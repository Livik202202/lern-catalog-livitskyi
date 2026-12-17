import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Resource } from '../types';

type ResourceCardProps = {
  resource: Resource;
};

export default function ResourceCard(props: ResourceCardProps) {
  function handlePress() {
    console.log('Натискання перевірено');
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{props.resource.title}</Text>
      <Text style={styles.meta}>{props.resource.minutes} хв</Text>
      <Pressable
        onPress={handlePress}
        style={styles.button}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>Перевірити кнопку</Text>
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
