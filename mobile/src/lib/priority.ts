import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Resource } from '../types';

export type Priority = 'Звичайний' | 'Високий';
export type Priorities = Record<number, Priority>;

export const PRIORITY_KEY = 'learn-catalog:priorities:v1';

export function sortByPriority(
  items: Resource[],
  priorities: Priorities
): Resource[] {
  const rank = (item: Resource) => (priorities[item.id] === 'Високий' ? 0 : 1);
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => rank(a.item) - rank(b.item) || a.index - b.index)
    .map((entry) => entry.item);
}

export function parsePriorities(value: unknown): Priorities {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Некоректні пріоритети.');
  }
  const result: Priorities = {};
  for (const [key, level] of Object.entries(value)) {
    if (!/^[1-9]\d*$/.test(key) || (level !== 'Звичайний' && level !== 'Високий')) {
      throw new Error('Некоректний запис пріоритету.');
    }
    result[Number(key)] = level;
  }
  return result;
}

export async function readPriorities(): Promise<Priorities> {
  const raw = await AsyncStorage.getItem(PRIORITY_KEY);
  return raw === null ? {} : parsePriorities(JSON.parse(raw));
}

export async function writePriorities(value: Priorities): Promise<void> {
  await AsyncStorage.setItem(PRIORITY_KEY, JSON.stringify(value));
}
