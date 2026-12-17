import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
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
import {
  readPriorities,
  sortByPriority,
  writePriorities,
} from './src/lib/priority';
import type { Priority } from './src/lib/priority';
import ResourceDetails from './src/components/ResourceDetails';
import config from './src/api-config.json';
import { resources as initialResources } from './src/data/resources';
import { loadCatalog } from './src/lib/api';
import { fetchState, pushState } from './src/lib/sync';
import {
  emptyData,
  readSaved,
  resetSaved,
  withFavorite,
  withNote,
  writeSaved,
} from './src/lib/storage';
import type { SavedData } from './src/lib/storage';
import type { Resource } from './src/types';

export default function App() {
  const [resources, setResources] = useState<Resource[]>(initialResources);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasLoaded, setHasLoaded] = useState(false);
  const [studentCode, setStudentCode] = useState('');
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [saved, setSaved] = useState<SavedData>(emptyData);
  const [restoring, setRestoring] = useState(true);
  const [storageError, setStorageError] = useState('');
  const [writing, setWriting] = useState(false);
  const [revision, setRevision] = useState<number | null>(null);
  const [syncMessage, setSyncMessage] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [priorities, setPriorities] = useState<Record<number, Priority>>({});
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const favorites = saved.favorites;
  const notes = saved.notes;

  async function restore() {
    setRestoring(true);
    setStorageError('');
    try {
      setSaved(await readSaved());
    } catch (cause) {
      const reason = cause instanceof Error ? cause.message : 'невідома помилка';
      setStorageError(
        'Не вдалося прочитати збережені дані: ' +
          reason +
          ' Запис не змінено.'
      );
    } finally {
      setRestoring(false);
    }
  }

  useEffect(() => {
    restore();
    readPriorities()
      .then(setPriorities)
      .catch(() => setPriorities({}));
  }, []);

  function changePriority(id: number, value: Priority) {
    const next = { ...priorities, [id]: value };
    setPriorities(next);
    writePriorities(next).catch(() =>
      setStorageError('Не вдалося зберегти пріоритет. Спробуйте ще раз.')
    );
  }

  async function commit(next: SavedData) {
    if (writing || restoring || storageError !== '') {
      throw new Error('Сховище зараз недоступне');
    }
    setWriting(true);
    try {
      await writeSaved(next);
      setSaved(next);
    } finally {
      setWriting(false);
    }
    if (revision !== null && studentCode.trim()) {
      setSyncMessage('Синхронізація…');
      try {
        setRevision(await pushState(studentCode, revision, next));
        setSyncMessage('Синхронізовано');
      } catch (cause) {
        setSyncMessage(
          'Не синхронізовано: ' +
            (cause instanceof Error ? cause.message : 'помилка') +
            '. Зміну збережено на пристрої.'
        );
      }
    }
  }

  async function signIn() {
    setSyncMessage('Завантаження стану…');
    try {
      const remote = await fetchState(studentCode);
      await writeSaved(remote.data);
      setSaved(remote.data);
      setRevision(remote.revision);
      setSyncMessage('Стан відновлено з сервера');
    } catch (cause) {
      setSyncMessage(
        'Не вдалося увійти: ' +
          (cause instanceof Error ? cause.message : 'помилка')
      );
    }
  }

  async function resetStorage() {
    try {
      await resetSaved();
      setSaved(emptyData);
      setStorageError('');
    } catch {
      setStorageError('Не вдалося скинути власний запис. Спробуйте ще раз.');
    }
  }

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
    if (writing || restoring || storageError !== '') {
      return;
    }
    commit(withFavorite(saved, id, !favorites[id])).catch(() =>
      setStorageError('Не вдалося записати обране. Спробуйте ще раз.')
    );
  }

  const term = query.trim().toLowerCase();
  const filtered = resources.filter(
    (resource) =>
      resource.title.toLowerCase().includes(term) &&
      (!onlyFavorites || Boolean(favorites[resource.id]))
  );
  const visible = onlyFavorites
    ? sortByPriority(filtered, priorities)
    : filtered;
  const unavailableIds = Object.keys(favorites)
    .map(Number)
    .filter((id) => !resources.some((resource) => resource.id === id));
  const locked = restoring || storageError !== '';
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
            busy={writing || locked}
            syncMessage={syncMessage}
            onSave={(text) => commit(withNote(saved, selected.id, text))}
            onDelete={() => commit(withNote(saved, selected.id, ''))}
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
        <Pressable
          onPress={signIn}
          disabled={!studentCode.trim() || restoring}
          style={[
            styles.clear,
            (!studentCode.trim() || restoring) && styles.disabled,
          ]}
          accessibilityRole="button"
        >
          <Text style={styles.clearText}>Увійти</Text>
        </Pressable>
        {syncMessage !== '' && (
          <Text style={styles.status} accessibilityLiveRegion="polite">
            {syncMessage}
          </Text>
        )}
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
        {restoring && (
          <Text style={styles.status} accessibilityLiveRegion="polite">
            Відновлюємо дані
          </Text>
        )}
        {storageError !== '' && (
          <View style={styles.diagnostics}>
            <Text style={styles.error}>{storageError}</Text>
            <Pressable
              onPress={restore}
              style={styles.clear}
              accessibilityRole="button"
            >
              <Text style={styles.clearText}>Повторити читання</Text>
            </Pressable>
            <Pressable
              onPress={resetStorage}
              style={styles.clear}
              accessibilityRole="button"
            >
              <Text style={styles.clearText}>Скинути власні дані</Text>
            </Pressable>
          </View>
        )}
        <Pressable
          onPress={() => setOnlyFavorites((previous) => !previous)}
          style={styles.clear}
          accessibilityRole="button"
        >
          <Text style={styles.clearText}>
            {onlyFavorites ? 'Показати весь каталог' : 'Екран «Обране»'}
          </Text>
        </Pressable>
        {onlyFavorites && unavailableIds.length > 0 && (
          <Text style={styles.hint}>
            Ресурс зараз недоступний: {unavailableIds.join(', ')}. Дані
            збережено.
          </Text>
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
          extraData={[favorites, priorities, onlyFavorites]}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <ResourceCard
              resource={item}
              isFavorite={Boolean(favorites[item.id])}
              onToggle={() => toggleFavorite(item.id)}
              onOpen={() => setSelectedId(item.id)}
              priority={
                onlyFavorites ? priorities[item.id] ?? 'Звичайний' : undefined
              }
              onPriorityChange={(value) => changePriority(item.id, value)}
            />
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {onlyFavorites && Object.keys(favorites).length === 0
                ? 'Обране порожнє. Поверніться до каталогу й натисніть зірку на картці ресурсу.'
                : resources.length === 0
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
