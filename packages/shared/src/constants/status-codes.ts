export const STATUS_CODE_RANGES = {
  info: { min: 100, max: 199, color: 'var(--code-2xx)' },
  success: { min: 200, max: 299, color: 'var(--code-2xx)' },
  redirect: { min: 300, max: 399, color: 'var(--code-3xx)' },
  clientError: { min: 400, max: 499, color: 'var(--code-4xx)' },
  serverError: { min: 500, max: 599, color: 'var(--code-5xx)' },
} as const;

export function getStatusColor(status: number): string {
  if (status >= 500) return STATUS_CODE_RANGES.serverError.color;
  if (status >= 400) return STATUS_CODE_RANGES.clientError.color;
  if (status >= 300) return STATUS_CODE_RANGES.redirect.color;
  if (status >= 200) return STATUS_CODE_RANGES.success.color;
  return STATUS_CODE_RANGES.info.color;
}
