import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEY = 'learn-catalog:local:v3';

export type SavedData = {
  version: 1;
  favorites: Record<number, true>;
  notes: Record<number, string>;
};

export const emptyData: SavedData = { version: 1, favorites: {}, notes: {} };

function parseId(key: string): number {
  if (!/^[1-9]\d*$/.test(key)) {
    throw new Error('Некоректний ключ id: ' + key);
  }
  const id = Number(key);
  if (!Number.isSafeInteger(id)) {
    throw new Error('Некоректний ключ id: ' + key);
  }
  return id;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseSaved(value: unknown): SavedData {
  if (!isPlainObject(value) || value.version !== 1) {
    throw new Error('Невідомий формат збережених даних.');
  }
  if (!isPlainObject(value.favorites) || !isPlainObject(value.notes)) {
    throw new Error('Обране й примітки мають бути об’єктами.');
  }
  const favorites: Record<number, true> = {};
  for (const [key, flag] of Object.entries(value.favorites)) {
    const id = parseId(key);
    if (flag !== true) {
      throw new Error('Значення обраного має бути true.');
    }
    favorites[id] = true;
  }
  const notes: Record<number, string> = {};
  for (const [key, text] of Object.entries(value.notes)) {
    const id = parseId(key);
    if (typeof text !== 'string') {
      throw new Error('Примітка має бути текстом.');
    }
    const cleaned = text.trim();
    if (cleaned.length < 1 || cleaned.length > 120) {
      throw new Error('Примітка має містити 1–120 символів.');
    }
    notes[id] = cleaned;
  }
  return { version: 1, favorites, notes };
}

export async function readSaved(): Promise<SavedData> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    return { version: 1, favorites: {}, notes: {} };
  }
  return parseSaved(JSON.parse(raw));
}

export async function writeSaved(data: SavedData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export async function resetSaved(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}

export function withFavorite(
  data: SavedData,
  id: number,
  isFavorite: boolean
): SavedData {
  const favorites = { ...data.favorites };
  if (isFavorite) {
    favorites[id] = true;
  } else {
    delete favorites[id];
  }
  return { ...data, favorites };
}

export function withNote(data: SavedData, id: number, text: string): SavedData {
  const notes = { ...data.notes };
  const cleaned = text.trim();
  if (cleaned === '') {
    delete notes[id];
  } else {
    notes[id] = cleaned;
  }
  return { ...data, notes };
}
