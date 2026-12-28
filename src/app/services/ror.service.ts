import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { InstituteResult, RorResponse } from '../models/ror.models';
import { buildFilter, mapResponse } from '../utils/ror-utils';

export const ROR_API = 'https://api.ror.org/organizations';

@Injectable({ providedIn: 'root' })
export class RorService {
  private readonly http = inject(HttpClient);

  search(query: string, country: string, type: string, page: number): Observable<InstituteResult> {
    let params = new HttpParams().set('query', query.trim()).set('page', String(Math.max(1, page)));
    const filter = buildFilter(country, type);
    if (filter) params = params.set('filter', filter);
    return this.http.get<RorResponse>(ROR_API, { params }).pipe(map(mapResponse));
  }
}
