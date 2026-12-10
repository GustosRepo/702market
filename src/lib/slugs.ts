export function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function resolveEventSlug(title: string, enteredSlug: string, originalSlug?: string) {
  const value = enteredSlug.trim();
  if (value === originalSlug) return originalSlug;
  return createSlug(value || title);
}

export function decodeEventSlugParam(param: string) {
  try {
    return decodeURIComponent(param);
  } catch {
    return undefined;
  }
}
