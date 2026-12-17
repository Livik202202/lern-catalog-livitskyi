jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

import { sortByPriority } from '../../src/lib/priority';

test('високий пріоритет стає першим, решта зберігає порядок', () => {
  const items = [
    { id: 11, title: 'А', minutes: 10 },
    { id: 12, title: 'Б', minutes: 15 },
    { id: 13, title: 'В', minutes: 20 },
  ];
  const sorted = sortByPriority(items, { 12: 'Високий' });
  expect(sorted.map((item) => item.id)).toEqual([12, 11, 13]);
});
