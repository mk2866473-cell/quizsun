const RTL_SCRIPT_REGEX =
  /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

export function hasRtlText(text?: string | null): boolean {
  if (!text) return false;
  return RTL_SCRIPT_REGEX.test(text);
}

export function getTextDir(text?: string | null): 'rtl' | 'ltr' {
  return hasRtlText(text) ? 'rtl' : 'ltr';
}
