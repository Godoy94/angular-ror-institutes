import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ROR_API } from '../../services/ror.service';
import { FAVORITES_KEY } from '../../services/favorites.service';
import { emptyRorFixture, rorFixture } from '../../testing/ror-fixtures';
import { DirectoryPageComponent } from './directory-page';

describe('DirectoryPageComponent', () => {
  let fixture: ComponentFixture<DirectoryPageComponent>;
  let component: DirectoryPageComponent;
  let httpMock: HttpTestingController;

  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = () => el().textContent ?? '';

  const flush = (opts: { empty?: boolean; fail?: boolean } = {}) => {
    const req = httpMock.expectOne((r) => r.url === ROR_API);
    if (opts.fail) req.flush('erro', { status: 503, statusText: 'Indisponível' });
    else req.flush(opts.empty ? emptyRorFixture : rorFixture);
    fixture.detectChanges();
    return req;
  };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [DirectoryPageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(DirectoryPageComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('carrega o diretório inicial com instituições e facetas', () => {
    fixture.detectChanges();
    expect(text()).toContain('Consultando o registro ROR');
    flush();
    expect(el().querySelectorAll('.card')).toHaveLength(3);
    expect(text()).toContain('Universidade de São Paulo');
    expect(text()).toContain('553 instituições');
    expect(component.countries()).toHaveLength(2);
    expect(text()).toContain('Brasil (242)');
    expect(text()).toContain('Ensino (483)');
  });

  it('mostra erro e tenta novamente', () => {
    fixture.detectChanges();
    flush({ fail: true });
    expect(el().querySelector('[role="alert"]')?.textContent).toContain('Não foi possível consultar o ROR');
    component.retry();
    fixture.detectChanges();
    flush();
    expect(el().querySelectorAll('.card')).toHaveLength(3);
  });

  it('mostra estado vazio', () => {
    fixture.detectChanges();
    flush({ empty: true });
    expect(text()).toContain('Nenhuma instituição encontrada');
  });

  it('busca por sugestão', () => {
    fixture.detectChanges();
    flush();
    component.useSuggestion('Fiocruz');
    const req = httpMock.expectOne((r) => r.url === ROR_API);
    expect(req.request.params.get('query')).toBe('Fiocruz');
    req.flush(rorFixture);
    fixture.detectChanges();
    expect(component.searchedQuery()).toBe('Fiocruz');
  });

  it('aplica filtros de país e tipo e limpa filtros', () => {
    fixture.detectChanges();
    flush();
    component.form.patchValue({ country: 'BR', type: 'education' });
    component.changeFilter();
    let req = httpMock.expectOne((r) => r.url === ROR_API);
    expect(req.request.params.get('filter')).toBe('country.country_code:BR,types:education');
    req.flush(rorFixture);
    fixture.detectChanges();
    component.clearFilters();
    req = httpMock.expectOne((r) => r.url === ROR_API);
    expect(req.request.params.has('filter')).toBe(false);
    req.flush(rorFixture);
    fixture.detectChanges();
    expect(component.form.controls.country.value).toBe('');
  });

  it('pagina os resultados', () => {
    fixture.detectChanges();
    flush();
    expect(component.pages()).toBe(28);
    component.goToPage(2);
    const req = httpMock.expectOne((r) => r.url === ROR_API);
    expect(req.request.params.get('page')).toBe('2');
    req.flush(rorFixture);
    fixture.detectChanges();
    expect(text()).toContain('Página 2 de 28');
    component.goToPage(2);
    component.goToPage(99);
    httpMock.expectNone((r) => r.url === ROR_API);
  });

  it('refina resultados da página', () => {
    fixture.detectChanges();
    flush();
    component.refine.setValue('porto');
    fixture.detectChanges();
    expect(el().querySelectorAll('.card')).toHaveLength(1);
    component.refine.setValue('nada aqui');
    fixture.detectChanges();
    expect(text()).toContain('Nenhuma instituição desta página corresponde');
  });

  it('abre e fecha a ficha institucional com coordenadas', () => {
    fixture.detectChanges();
    flush();
    component.select(component.items()[0]);
    fixture.detectChanges();
    const detail = el().querySelector('.detail');
    expect(detail?.textContent).toContain('036rp1748');
    expect(detail?.textContent).toContain('23.5475° S, 46.6361° O');
    expect(detail?.textContent).toContain('Hospital Universitário');
    expect(detail?.textContent).toContain('Organização vinculada');
    component.select(component.items()[0]);
    fixture.detectChanges();
    expect(el().querySelector('.detail')).toBeNull();
  });

  it('favorita e desfavorita instituições', () => {
    fixture.detectChanges();
    flush();
    const star = el().querySelector<HTMLButtonElement>('.star');
    star?.click();
    fixture.detectChanges();
    expect(component.favoritesService.count()).toBe(1);
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]')).toHaveLength(1);
    expect(star?.textContent?.trim()).toBe('★');
    component.toggleFavorite(component.items()[0]);
    expect(component.favoritesService.count()).toBe(0);
  });
});
