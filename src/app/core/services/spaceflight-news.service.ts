import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ApiInfo,
  ContentKind,
  ListQuery,
  PaginatedResponse,
  SpaceItem,
} from '../models/space-news';

export const API_BASE = 'https://api.spaceflightnewsapi.net/v4';

@Injectable({ providedIn: 'root' })
export class SpaceflightNewsService {
  private readonly http = inject(HttpClient);

  /** Monta os parâmetros de consulta ignorando filtros vazios. */
  static buildParams(query: ListQuery): HttpParams {
    let params = new HttpParams().set('limit', query.limit).set('offset', query.offset);
    const search = query.search?.trim();
    if (search) params = params.set('search', search);
    if (query.news_site) params = params.set('news_site', query.news_site);
    if (query.ordering) params = params.set('ordering', query.ordering);
    if (query.has_launch) params = params.set('has_launch', 'true');
    return params;
  }

  list(kind: ContentKind, query: ListQuery): Observable<PaginatedResponse<SpaceItem>> {
    return this.http.get<PaginatedResponse<SpaceItem>>(`${API_BASE}/${kind}/`, {
      params: SpaceflightNewsService.buildParams(query),
    });
  }

  article(id: number): Observable<SpaceItem> {
    return this.http.get<SpaceItem>(`${API_BASE}/articles/${id}/`);
  }

  info(): Observable<ApiInfo> {
    return this.http.get<ApiInfo>(`${API_BASE}/info/`);
  }
}
