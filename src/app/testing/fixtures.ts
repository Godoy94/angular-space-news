import { ApiInfo, PaginatedResponse, SpaceItem } from '../core/models/space-news';

export function makeItem(overrides: Partial<SpaceItem> = {}): SpaceItem {
  return {
    id: 1,
    title: 'SpaceX lança nova missão',
    authors: [{ name: 'Jane Doe', socials: null }],
    url: 'https://example.com/noticia-1',
    image_url: 'https://example.com/img-1.jpg',
    news_site: 'SpaceNews',
    summary: 'Resumo da notícia [&hellip;]',
    published_at: '2026-12-20T12:00:00Z',
    updated_at: '2026-12-20T12:00:00Z',
    featured: false,
    launches: [],
    events: [],
    ...overrides,
  };
}

export function makePage(
  items: SpaceItem[],
  count = items.length,
  next: string | null = null,
): PaginatedResponse<SpaceItem> {
  return { count, next, previous: null, results: items };
}

export function makeItems(n: number, startId = 1): SpaceItem[] {
  return Array.from({ length: n }, (_, i) =>
    makeItem({ id: startId + i, title: 'Notícia ' + (startId + i) }),
  );
}

export const INFO: ApiInfo = { version: '4.40.1', news_sites: ['NASA', 'SpaceNews', 'ESA'] };
