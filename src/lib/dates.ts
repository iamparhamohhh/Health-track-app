/** Local calendar date as YYYY-MM-DD (matches server date.today() in same timezone). */
export function getLocalLogDate(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatWeekdayShort(dateStr: string): string {
  const [y, mo, d] = dateStr.slice(0, 10).split('-').map(Number);
  const date = new Date(y, mo - 1, d);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

/** Zero-fill the last 7 local calendar days for sleep charts. */
export function fillWeeklySleepChart(
  rawData: { date: string; value?: number | null }[]
): { day: string; hours: number }[] {
  const valueByDate = new Map<string, number>();
  for (const item of rawData) {
    const key = String(item.date).slice(0, 10);
    valueByDate.set(key, Number(item.value) || 0);
  }

  const result: { day: string; hours: number }[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getLocalLogDate(d);
    result.push({
      day: d.toLocaleDateString('en-US', { weekday: 'short' }),
      hours: valueByDate.get(key) ?? 0,
    });
  }
  return result;
}

/** Matches backend security.is_password_strong */
export function isPasswordStrong(password: string): boolean {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password)
  );
}

export function buildProfilePayload(formData: {
  full_name: string;
  birth_date: string;
  gender: string;
  height_cm: string;
  weight_kg?: string;
  activity_level: string;
}): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  const name = formData.full_name?.trim();
  if (name) payload.full_name = name;
  if (formData.birth_date) payload.birth_date = formData.birth_date;
  if (formData.gender) payload.gender = formData.gender;
  if (formData.height_cm) payload.height_cm = Number(formData.height_cm);
  if (formData.weight_kg) payload.initial_weight_kg = Number(formData.weight_kg);
  if (formData.activity_level) payload.activity_level = formData.activity_level;
  return payload;
}
