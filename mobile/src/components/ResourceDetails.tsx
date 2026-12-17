import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';
import { validateNote } from '../lib/note';
import type { Resource } from '../types';

type ResourceDetailsProps = {
  resource: Resource;
  savedNote: string;
  busy: boolean;
  syncMessage: string;
  onSave: (text: string) => Promise<void>;
  onDelete: () => Promise<void>;
  onBack: () => void;
};

export default function ResourceDetails(props: ResourceDetailsProps) {
  const [draft, setDraft] = useState(props.savedNote);
  const [message, setMessage] = useState('');

  async function handleSave() {
    let cleaned: string;
    try {
      cleaned = validateNote(draft);
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Некоректна примітка.');
      return;
    }
    try {
      await props.onSave(cleaned);
      setDraft(cleaned);
      setMessage('Збережено на пристрої.');
    } catch {
      setMessage('Не вдалося зберегти. Чернетку збережено, спробуйте ще раз.');
    }
  }

  async function handleDelete() {
    try {
      await props.onDelete();
      setDraft('');
      setMessage('Примітку видалено.');
    } catch {
      setMessage('Не вдалося видалити. Спробуйте ще раз.');
    }
  }

  const cannotDelete = props.busy || props.savedNote === '';

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>{props.resource.title}</Text>
      <Text style={styles.meta}>
        №{props.resource.id} · {props.resource.minutes} хв
      </Text>
      <Text style={styles.label}>Власна примітка (1–120 символів)</Text>
      <TextInput
        value={draft}
        onChangeText={(text) => {
          setDraft(text);
          setMessage('');
        }}
        multiline
        style={styles.input}
        accessibilityLabel="Власна примітка"
      />
      <Pressable
        onPress={handleSave}
        disabled={props.busy}
        style={[styles.primary, props.busy && styles.disabled]}
        accessibilityRole="button"
      >
        <Text style={styles.primaryText}>Зберегти примітку</Text>
      </Pressable>
      <Pressable
        onPress={handleDelete}
        disabled={cannotDelete}
        style={[styles.secondary, cannotDelete && styles.disabled]}
        accessibilityRole="button"
      >
        <Text style={styles.secondaryText}>Видалити примітку</Text>
      </Pressable>
      <Text style={styles.label} accessibilityLiveRegion="polite">
        {message}
      </Text>
      <Text style={styles.label} accessibilityLiveRegion="polite">
        {props.syncMessage}
      </Text>
      <Text style={styles.label} testID="saved-note">
        {props.savedNote}
      </Text>
      <Text style={styles.label}>
        {props.savedNote ? '' : 'Ще немає примітки'}
      </Text>
      <Pressable
        onPress={props.onBack}
        style={styles.secondary}
        accessibilityRole="button"
      >
        <Text style={styles.secondaryText}>Назад</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 12,
    paddingBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a2340',
  },
  meta: {
    fontSize: 16,
    color: '#4a5578',
  },
  label: {
    fontSize: 16,
    color: '#1a2340',
  },
  input: {
    minHeight: 96,
    borderWidth: 1,
    borderColor: '#7a86a8',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
    textAlignVertical: 'top',
  },
  primary: {
    backgroundColor: '#2d4bd6',
    minHeight: 48,
    justifyContent: 'center',
    borderRadius: 8,
    padding: 12,
  },
  primaryText: {
    color: '#ffffff',
    fontSize: 16,
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
  secondary: {
    minHeight: 48,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2d4bd6',
    borderRadius: 8,
    padding: 12,
  },
  secondaryText: {
    color: '#2d4bd6',
    fontSize: 16,
    textAlign: 'center',
  },
});
