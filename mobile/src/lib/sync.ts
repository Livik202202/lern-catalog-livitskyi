import config from '../api-config.json';
import { parseSaved } from './storage';
import type { SavedData } from './storage';

export type ServerState = { data: SavedData; revision: number };

function headers(studentCode: string) {
  return {
    'X-Student-Code': studentCode.trim(),
    'Content-Type': 'application/json',
  };
}

function readRevision(value: unknown): number {
  const revision = (value as { revision?: unknown } | null)?.revision;
  if (typeof revision !== 'number' || !Number.isSafeInteger(revision)) {
    throw new Error('Сервер не повернув revision.');
  }
  return revision;
}

export async function fetchState(studentCode: string): Promise<ServerState> {
  const response = await fetch(config.base + '/me/state', {
    headers: headers(studentCode),
  });
  if (!response.ok) {
    throw new Error('HTTP ' + response.status);
  }
  const value: unknown = await response.json();
  const record = value as Record<string, unknown>;
  const data = parseSaved({
    version: record.version,
    favorites: record.favorites,
    notes: record.notes,
  });
  return { data, revision: readRevision(value) };
}

export async function pushState(
  studentCode: string,
  revision: number,
  data: SavedData
): Promise<number> {
  const response = await fetch(config.base + '/me/state', {
    method: 'PUT',
    headers: headers(studentCode),
    body: JSON.stringify({ revision, data }),
  });
  if (response.status === 409) {
    throw new Error('Конфлікт: сервер має новіший стан (HTTP 409).');
  }
  if (!response.ok) {
    throw new Error('HTTP ' + response.status);
  }
  return readRevision(await response.json());
}
