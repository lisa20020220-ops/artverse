/** <input type="datetime-local"> 값(예: 2026-12-13T14:00)을 한국 시간으로 해석한다 */
export function parseKstLocal(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00+09:00`);
  return isNaN(date.getTime()) ? null : date;
}

/** Date → datetime-local 입력값 (한국 시간) */
export function toKstLocalInput(date: Date) {
  return new Date(date.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 16);
}
