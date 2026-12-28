import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { InstituteResult } from '../models/ror.models';
import { emptyRorFixture, rorFixture } from '../testing/ror-fixtures';
import { ROR_API, RorService } from './ror.service';

describe('RorService', () => {
  let service: RorService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(RorService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('consulta a API com termo e página', () => {
    let result: InstituteResult | undefined;
    service.search(' universidade ', '', '', 2).subscribe((r) => (result = r));
    const req = httpMock.expectOne((r) => r.url === ROR_API);
    expect(req.request.params.get('query')).toBe('universidade');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.has('filter')).toBe(false);
    req.flush(rorFixture);
    expect(result?.items).toHaveLength(3);
    expect(result?.total).toBe(553);
  });

  it('envia filtros de país e tipo', () => {
    service.search('instituto', 'BR', 'education', 1).subscribe();
    const req = httpMock.expectOne((r) => r.url === ROR_API);
    expect(req.request.params.get('filter')).toBe('country.country_code:BR,types:education');
    req.flush(emptyRorFixture);
  });

  it('propaga erros HTTP', () => {
    let failed = false;
    service.search('x', '', '', 1).subscribe({ error: () => (failed = true) });
    httpMock.expectOne((r) => r.url === ROR_API).flush('erro', { status: 500, statusText: 'Erro' });
    expect(failed).toBe(true);
  });
});
