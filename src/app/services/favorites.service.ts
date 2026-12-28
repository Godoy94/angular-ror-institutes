import { Injectable, computed, signal } from '@angular/core';
import { Institute } from '../models/ror.models';
import { isInstituteList } from '../utils/ror-utils';

export const FAVORITES_KEY = 'ror-institutes:favoritas';

function read(): Institute[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]');
    return isInstituteList(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly state = signal<Institute[]>(read());

  readonly favorites = this.state.asReadonly();
  readonly count = computed(() => this.state().length);

  isFavorite(id: string): boolean {
    return this.state().some((i) => i.id === id);
  }

  toggle(institute: Institute): boolean {
    const exists = this.isFavorite(institute.id);
    this.persist(exists ? this.state().filter((i) => i.id !== institute.id) : [institute, ...this.state()]);
    return !exists;
  }

  remove(id: string): void {
    this.persist(this.state().filter((i) => i.id !== id));
  }

  clear(): void {
    this.persist([]);
  }

  private persist(list: Institute[]): void {
    this.state.set(list);
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(list));
    } catch {
      // Armazenamento indisponível: mantém apenas em memória.
    }
  }
}
