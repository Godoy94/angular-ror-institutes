import { TestBed } from '@angular/core/testing';
import { savedInstitute } from '../testing/ror-fixtures';
import { FAVORITES_KEY, FavoritesService } from './favorites.service';

describe('FavoritesService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('alterna favoritas e persiste', () => {
    const service = TestBed.inject(FavoritesService);
    expect(service.count()).toBe(0);
    expect(service.toggle(savedInstitute)).toBe(true);
    expect(service.isFavorite(savedInstitute.id)).toBe(true);
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]')).toHaveLength(1);
    expect(service.toggle(savedInstitute)).toBe(false);
    expect(service.count()).toBe(0);
  });

  it('restaura favoritas salvas e ignora dados inválidos', () => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([savedInstitute]));
    expect(TestBed.inject(FavoritesService).favorites()[0].name).toBe('Fundação Oswaldo Cruz');
    TestBed.resetTestingModule();
    localStorage.setItem(FAVORITES_KEY, 'nope{');
    expect(TestBed.inject(FavoritesService).count()).toBe(0);
  });

  it('remove e limpa', () => {
    const service = TestBed.inject(FavoritesService);
    service.toggle(savedInstitute);
    service.toggle({ ...savedInstitute, id: 'https://ror.org/outro' });
    service.remove(savedInstitute.id);
    expect(service.favorites().map((f) => f.id)).toEqual(['https://ror.org/outro']);
    service.clear();
    expect(service.count()).toBe(0);
  });
});
