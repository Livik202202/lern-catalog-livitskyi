export function validateNote(text: string): string {
  const cleaned = text.trim();
  if (cleaned.length === 0) {
    throw new Error('Введіть текст примітки.');
  }
  if (cleaned.length >= 120) {
    throw new Error('Примітка задовга: скоротіть її до 120 символів.');
  }
  return cleaned;
}
