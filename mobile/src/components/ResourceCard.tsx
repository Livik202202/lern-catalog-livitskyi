import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Resource } from '../types';

type ResourceCardProps = {
  resource: Resource;
  isFavorite: boolean;
  onToggle: () => void;
  onOpen: () => void;
  priority?: Priority;
  onPriorityChange?: (priority: Priority) => void;
};

export type Priority = 'Звичайний' | 'Високий';

export default function ResourceCard(props: ResourceCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{props.resource.title}</Text>
      <Text style={styles.meta}>
        №{props.resource.id} · {props.resource.minutes} хв
      </Text>
      <Text style={styles.status}>
        {props.isFavorite ? 'В обраному' : 'Не в обраному'}
      </Text>
      {props.priority && props.onPriorityChange && (
        <View style={styles.priorityRow}>
          <Text style={styles.status}>Пріоритет: {props.priority}</Text>
          {(['Звичайний', 'Високий'] as const).map((option) => (
            <Pressable
              key={option}
              onPress={() => props.onPriorityChange?.(option)}
              style={[
                styles.openButton,
                props.priority === option && styles.selected,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: props.priority === option }}
              accessibilityLabel={'Пріоритет ' + option}
            >
              <Text style={styles.openText}>{option}</Text>
            </Pressable>
          ))}
        </View>
      )}
      <Pressable
        onPress={props.onToggle}
        style={styles.button}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>
          {props.isFavorite ? 'Прибрати з обраного' : 'Додати в обране'}
        </Text>
      </Pressable>
      <Pressable
        onPress={props.onOpen}
        style={styles.openButton}
        accessibilityRole="button"
      >
        <Text style={styles.openText}>Відкрити деталі</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  priorityRow: {
    gap: 8,
    marginTop: 8,
  },
  selected: {
    backgroundColor: '#dfe6fb',
  },
  card: {
    padding: 16,
    backgroundColor: '#ffffff',
    borderRadius: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a2340',
  },
  meta: {
    fontSize: 16,
    color: '#4a5578',
    marginTop: 4,
  },
  status: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a2340',
    marginTop: 8,
  },
  button: {
    backgroundColor: '#2d4bd6',
    padding: 12,
    minHeight: 48,
    marginTop: 12,
    justifyContent: 'center',
    borderRadius: 8,
  },
  openButton: {
    minHeight: 48,
    marginTop: 8,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2d4bd6',
    borderRadius: 8,
    padding: 12,
  },
  openText: {
    color: '#2d4bd6',
    fontSize: 16,
    textAlign: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    textAlign: 'center',
  },
});
