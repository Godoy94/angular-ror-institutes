import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FAVORITES_KEY } from '../../services/favorites.service';
import { savedInstitute } from '../../testing/ror-fixtures';
import { FavoritesPageComponent } from './favorites-page';

describe('FavoritesPageComponent', () => {
  let fixture: ComponentFixture<FavoritesPageComponent>;
  let component: FavoritesPageComponent;

  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = () => el().textContent ?? '';

  const porto = {
    ...savedInstitute,
    id: 'https://ror.org/pt1',
    name: 'Universidade do Porto',
    acronym: 'UP',
    countryCode: 'PT',
    countryName: 'Portugal',
    city: 'Porto',
    types: ['education'],
  };

  const setup = async (items: unknown[] = []) => {
    localStorage.clear();
    if (items.length) localStorage.setItem(FAVORITES_KEY, JSON.stringify(items));
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [FavoritesPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(FavoritesPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  it('mostra estado vazio', async () => {
    await setup();
    expect(text()).toContain('Você ainda não tem favoritas');
  });

  it('lista favoritas com resumo por tipo', async () => {
    await setup([savedInstitute, porto]);
    expect(el().querySelectorAll('.card')).toHaveLength(2);
    expect(text()).toContain('2 instituições favoritas');
    expect(component.countries().map((c) => c.code)).toEqual(['BR', 'PT']);
    expect(component.byType().length).toBe(3);
  });

  it('filtra por texto e por país', async () => {
    await setup([savedInstitute, porto]);
    component.search.setValue('porto');
    fixture.detectChanges();
    expect(el().querySelectorAll('.card')).toHaveLength(1);
    component.search.setValue('');
    component.country.setValue('BR');
    fixture.detectChanges();
    expect(component.filtered()[0].name).toBe('Fundação Oswaldo Cruz');
    component.search.setValue('zzz');
    fixture.detectChanges();
    expect(text()).toContain('Nenhuma favorita corresponde');
  });

  it('remove uma favorita', async () => {
    await setup([savedInstitute]);
    component.remove(savedInstitute.id);
    fixture.detectChanges();
    expect(text()).toContain('Você ainda não tem favoritas');
  });

  it('limpa favoritas com confirmação', async () => {
    await setup([savedInstitute, porto]);
    component.clear();
    fixture.detectChanges();
    expect(text()).toContain('Confirmar limpeza');
    expect(component.favoritesService.count()).toBe(2);
    component.clear();
    fixture.detectChanges();
    expect(component.favoritesService.count()).toBe(0);
  });
});
