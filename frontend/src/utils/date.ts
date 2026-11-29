export function formatPostDate(
  value: string | null | undefined,
  variant: 'long' | 'medium' | 'short' = 'long'
): string {
  if (!value || typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';

  // Support pre-formatted relative timestamps from DRF (e.g. "5 hours ago")
  const parsed = Date.parse(trimmed);
  if (Number.isNaN(parsed)) {
    return trimmed;
  }

  const options: Intl.DateTimeFormatOptions =
    variant === 'long'
      ? { month: 'long', day: 'numeric', year: 'numeric' }
      : variant === 'medium'
      ? { month: 'short', day: 'numeric', year: 'numeric' }
      : { month: 'short', day: 'numeric' };

  return new Date(parsed).toLocaleDateString('en-US', options);
}
