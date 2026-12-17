import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Resource } from '../types';

type ResourceCardProps = {
  resource: Resource;
  isFavorite: boolean;
  onToggle: () => void;
};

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
      <Pressable
        onPress={props.onToggle}
        style={styles.button}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>
          {props.isFavorite ? 'Прибрати з обраного' : 'Додати в обране'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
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
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    textAlign: 'center',
  },
});
