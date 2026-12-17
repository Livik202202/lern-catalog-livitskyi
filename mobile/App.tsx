import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import ResourceCard from './src/components/ResourceCard';
import ResourceDetails from './src/components/ResourceDetails';
import config from './src/api-config.json';
import { resources as initialResources } from './src/data/resources';
import { loadCatalog } from './src/lib/api';
import type { Resource } from './src/types';

export default function App() {
  const [resources, setResources] = useState<Resource[]>(initialResources);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasLoaded, setHasLoaded] = useState(false);
  const [studentCode, setStudentCode] = useState('');
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [favorites, setFavorites] = useState<Record<number, boolean>>({});
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [notes, setNotes] = useState<Record<number, string>>({});

  async function refresh(url: string = config.success, timeoutMs = 8000) {
    setLoading(true);
    setError('');
    try {
      const next = await loadCatalog(url, studentCode, timeoutMs);
      setResources(next);
      setHasLoaded(true);
    } catch (cause) {
      const message =
        cause instanceof Error && cause.name === 'AbortError'
          ? 'Час очікування вичерпано'
          : cause instanceof Error
            ? cause.message
            : 'Запит не вдався';
      setError(message + '. Показано попередні дані, їх не змінено.');
    } finally {
      setLoading(false);
    }
  }

  function toggleFavorite(id: number) {
    setFavorites((previous) => ({
      ...previous,
      [id]: !previous[id],
    }));
  }

  function saveNote(id: number, text: string) {
    setNotes((previous) => ({
      ...previous,
      [id]: text,
    }));
  }

  const term = query.trim().toLowerCase();
  const visible = resources.filter((resource) =>
    resource.title.toLowerCase().includes(term)
  );
  const selected = resources.find((resource) => resource.id === selectedId);

  if (selectedId !== null) {
    if (!selected) {
      return (
        <SafeAreaProvider>
          <SafeAreaView style={styles.screen}>
            <Text style={styles.empty}>Ресурс не знайдено</Text>
            <Pressable
              onPress={() => setSelectedId(null)}
              style={styles.clear}
              accessibilityRole="button"
            >
              <Text style={styles.clearText}>До каталогу</Text>
            </Pressable>
          </SafeAreaView>
        </SafeAreaProvider>
      );
    }
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.screen}>
          <ResourceDetails
            key={selected.id}
            resource={selected}
            savedNote={notes[selected.id] ?? ''}
            onSave={(text) => saveNote(selected.id, text)}
            onBack={() => setSelectedId(null)}
          />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <Image
            source={require('./assets/resource.png')}
            style={styles.image}
            resizeMode="contain"
            accessibilityLabel="Навчальний ресурс"
          />
          <Text style={styles.heading}>Мій каталог навчання</Text>
        </View>
        <Text style={styles.source}>
          {hasLoaded
            ? 'Дані з сервера (оновлено).'
            : 'Локальна перевірка: показано власні запасні дані.'}
        </Text>
        <Text style={styles.label}>Індивідуальний код студента</Text>
        <TextInput
          value={studentCode}
          onChangeText={setStudentCode}
          style={styles.input}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="Індивідуальний код студента"
        />
        {!studentCode.trim() && (
          <Text style={styles.hint}>
            Без коду запит недоступний. Код видає викладач.
          </Text>
        )}
        <Pressable
          onPress={() => refresh()}
          disabled={loading || !studentCode.trim()}
          style={[
            styles.refresh,
            (loading || !studentCode.trim()) && styles.disabled,
          ]}
          accessibilityRole="button"
        >
          <Text style={styles.refreshText}>Оновити каталог</Text>
        </Pressable>
        {loading && (
          <Text style={styles.status} accessibilityLiveRegion="polite">
            Завантаження…
          </Text>
        )}
        {error !== '' && (
          <Text style={styles.error} accessibilityLiveRegion="polite">
            {error}
          </Text>
        )}
        <Pressable
          onPress={() => setShowDiagnostics((previous) => !previous)}
          style={styles.clear}
          accessibilityRole="button"
        >
          <Text style={styles.clearText}>
            {showDiagnostics ? 'Сховати діагностику' : 'Показати діагностику'}
          </Text>
        </Pressable>
        {showDiagnostics && (
          <View style={styles.diagnostics}>
            {[
              ['Порожня відповідь', config.empty, 8000],
              ['Неправильна структура', config.invalid, 8000],
              ['HTTP-помилка', config.error, 8000],
              ['Повільний (500 мс)', config.slow, 500],
              ['Успішний /success', config.success, 8000],
            ].map(([title, url, timeout]) => (
              <Pressable
                key={String(title)}
                onPress={() => refresh(String(url), Number(timeout))}
                disabled={loading || !studentCode.trim()}
                style={styles.clear}
                accessibilityRole="button"
              >
                <Text style={styles.clearText}>{String(title)}</Text>
              </Pressable>
            ))}
          </View>
        )}
        <Text style={styles.label}>Пошук за назвою</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          style={styles.input}
          accessibilityLabel="Пошук за назвою"
          placeholder="Введіть частину назви"
        />
        <View style={styles.infoRow}>
          <Text style={styles.count}>Знайдено: {visible.length}</Text>
          <Pressable
            onPress={() => setQuery('')}
            style={styles.clear}
            accessibilityRole="button"
          >
            <Text style={styles.clearText}>Очистити пошук</Text>
          </Pressable>
        </View>
        <FlatList
          data={visible}
          extraData={favorites}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <ResourceCard
              resource={item}
              isFavorite={Boolean(favorites[item.id])}
              onToggle={() => toggleFavorite(item.id)}
              onOpen={() => setSelectedId(item.id)}
            />
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {resources.length === 0
                ? 'Сервер повернув порожній каталог. Натисніть «Оновити каталог» ще раз пізніше.'
                : 'За цим запитом нічого не знайдено. Змініть слово або натисніть «Очистити пошук».'}
            </Text>
          }
        />
        <StatusBar style="auto" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 20,
    backgroundColor: '#eef2fb',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  image: {
    width: 48,
    height: 48,
  },
  heading: {
    flex: 1,
    fontSize: 26,
    fontWeight: '700',
    color: '#1a2340',
  },
  label: {
    fontSize: 16,
    color: '#1a2340',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#7a86a8',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#ffffff',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 12,
  },
  count: {
    fontSize: 16,
    color: '#1a2340',
  },
  clear: {
    minHeight: 40,
    paddingHorizontal: 12,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2d4bd6',
    borderRadius: 8,
  },
  clearText: {
    fontSize: 16,
    color: '#2d4bd6',
  },
  list: {
    gap: 12,
    paddingBottom: 20,
  },
  empty: {
    fontSize: 16,
    color: '#4a5578',
  },
  source: {
    fontSize: 14,
    color: '#4a5578',
    marginBottom: 8,
  },
  hint: {
    fontSize: 14,
    color: '#4a5578',
    marginTop: 4,
  },
  refresh: {
    backgroundColor: '#2d4bd6',
    minHeight: 48,
    justifyContent: 'center',
    borderRadius: 8,
    marginTop: 8,
  },
  refreshText: {
    color: '#ffffff',
    fontSize: 16,
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
  status: {
    fontSize: 16,
    color: '#1a2340',
    marginTop: 8,
  },
  error: {
    fontSize: 16,
    color: '#8a1c1c',
    marginTop: 8,
  },
  diagnostics: {
    gap: 8,
    marginVertical: 8,
  },
});
