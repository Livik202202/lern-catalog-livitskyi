import { parseResources } from '../../src/lib/catalog';

test('повторний id відхиляється', () => {
  expect(() =>
    parseResources([
      { id: 11, title: 'А', minutes: 10 },
      { id: 11, title: 'Б', minutes: 20 },
    ])
  ).toThrow();
});

test('назва очищається від крайніх пробілів', () => {
  expect(parseResources([{ id: 12, title: '  Тема  ', minutes: 15 }])).toEqual([
    { id: 12, title: 'Тема', minutes: 15 },
  ]);
});
