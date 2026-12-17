import { validateNote } from '../../src/lib/note';

test('одна літера після trim', () => {
  expect(validateNote(' а ')).toBe('а');
});

test('порожній рядок відхиляється', () => {
  expect(() => validateNote('')).toThrow();
});

test('самі пробіли відхиляються', () => {
  expect(() => validateNote('     ')).toThrow();
});

test('120 літер допустимо', () => {
  const text = 'а'.repeat(120);
  expect(validateNote(text)).toBe(text);
});

test('121 літера відхиляється', () => {
  expect(() => validateNote('а'.repeat(121))).toThrow();
});
