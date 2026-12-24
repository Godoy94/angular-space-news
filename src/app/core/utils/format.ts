export const PAGE_SIZE = 9;

export function totalPages(count: number, size: number = PAGE_SIZE): number {
  return Math.max(1, Math.ceil(count / size));
}

export function pageOffset(page: number, size: number = PAGE_SIZE): number {
  return Math.max(0, page - 1) * size;
}

/** Remove tags HTML e entidades comuns que a API devolve nos resumos. */
export function cleanSummary(summary: string | null | undefined): string {
  if (!summary) return '';
  return summary
    .replace(/<[^>]*>/g, ' ')
    .replace(/\[&#8230;\]|&#8230;|&hellip;/g, '…')
    .replace(/\[&hellip;\]/g, '…')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/\s+…/g, '…')
    .trim();
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
