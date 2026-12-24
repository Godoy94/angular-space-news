export type ContentKind = 'articles' | 'blogs' | 'reports';

export interface Author {
  name: string;
  socials: unknown;
}

export interface LaunchRef {
  launch_id: string;
  provider: string;
}

export interface EventRef {
  event_id: number;
  provider: string;
}

export interface SpaceItem {
  id: number;
  title: string;
  authors: Author[];
  url: string;
  image_url: string;
  news_site: string;
  summary: string;
  published_at: string;
  updated_at: string;
  featured?: boolean;
  launches?: LaunchRef[];
  events?: EventRef[];
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ApiInfo {
  version: string;
  news_sites: string[];
}

export type Ordering = '-published_at' | 'published_at';

export interface ListQuery {
  limit: number;
  offset: number;
  search?: string;
  news_site?: string;
  ordering?: Ordering;
  has_launch?: boolean;
}

export type BookmarkKind = 'article' | 'blog' | 'report';

export interface Bookmark {
  kind: BookmarkKind;
  id: number;
  title: string;
  imageUrl: string;
  newsSite: string;
  publishedAt: string;
  summary: string;
  url: string;
  note: string;
  savedAt: string;
}
