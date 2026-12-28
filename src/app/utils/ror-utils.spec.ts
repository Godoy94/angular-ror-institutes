import { emptyRorFixture, rorFixture, savedInstitute } from '../testing/ror-fixtures';
import {
  buildFilter,
  countByType,
  countryLabel,
  displayName,
  filterInstitutes,
  flagEmoji,
  formatCoordinates,
  formatNumber,
  isInstituteList,
  mapOrganization,
  mapResponse,
  mapUrl,
  normalize,
  shortId,
  statusLabel,
  totalPages,
  typeLabel,
} from './ror-utils';

describe('ror-utils', () => {
  it('traduz tipos, status e países', () => {
    expect(typeLabel('education')).toBe('Ensino');
    expect(typeLabel('desconhecido')).toBe('desconhecido');
    expect(statusLabel('active')).toBe('Ativa');
    expect(statusLabel('x')).toBe('x');
    expect(countryLabel('BR', 'Brazil')).toBe('Brasil');
    expect(countryLabel('zz', 'Zembla')).toBe('Zembla');
  });

  it('gera emoji de bandeira a partir do código do país', () => {
    expect(flagEmoji('BR')).toBe('🇧🇷');
    expect(flagEmoji('pt')).toBe('🇵🇹');
    expect(flagEmoji('')).toBe('🏳️');
  });

  it('normaliza texto e encurta o ROR ID', () => {
    expect(normalize('  a   b ')).toBe('a b');
    expect(shortId('https://ror.org/036rp1748')).toBe('036rp1748');
  });

  it('escolhe o nome de exibição', () => {
    expect(displayName(rorFixture.items![0])).toBe('Universidade de São Paulo');
    expect(displayName(rorFixture.items![1])).toBe('Universidade Fernando Pessoa');
    expect(displayName({ id: 'x' })).toBe('Nome não informado');
  });

  it('mapeia uma organização completa', () => {
    const usp = mapOrganization(rorFixture.items![0]);
    expect(usp.rorId).toBe('036rp1748');
    expect(usp.acronym).toBe('USP');
    expect(usp.aliases).toEqual(['University of Sao Paulo']);
    expect(usp.countryName).toBe('Brasil');
    expect(usp.city).toBe('São Paulo');
    expect(usp.website).toBe('http://www5.usp.br/');
    expect(usp.wikipedia).toContain('wikipedia');
    expect(usp.relationships).toHaveLength(1);
    expect(usp.lat).toBe(-23.5475);
  });

  it('preenche valores padrão para organização incompleta', () => {
    const item = mapOrganization(rorFixture.items![2]);
    expect(item.name).toBe('Nome não informado');
    expect(item.countryName).toBe('País não informado');
    expect(item.city).toBe('Cidade não informada');
    expect(item.lat).toBeNull();
    expect(item.website).toBeNull();
    expect(item.established).toBeNull();
  });

  it('mapeia a resposta com facetas ordenadas', () => {
    const result = mapResponse(rorFixture);
    expect(result.total).toBe(553);
    expect(result.items).toHaveLength(3);
    expect(result.countries.map((c) => c.label)).toEqual(['Brasil', 'Portugal']);
    expect(result.countries[0].id).toBe('BR');
    expect(result.types.map((t) => t.id)).toEqual(['education', 'funder']);
    expect(mapResponse(emptyRorFixture).items).toEqual([]);
    expect(mapResponse({}).total).toBe(0);
  });

  it('monta o filtro de país e tipo', () => {
    expect(buildFilter('', '')).toBe('');
    expect(buildFilter('br', '')).toBe('country.country_code:BR');
    expect(buildFilter('', 'education')).toBe('types:education');
    expect(buildFilter('PT', 'healthcare')).toBe('country.country_code:PT,types:healthcare');
  });

  it('formata coordenadas e link do mapa', () => {
    expect(formatCoordinates(-23.5475, -46.63611)).toBe('23.5475° S, 46.6361° O');
    expect(formatCoordinates(41.14961, 8.6)).toBe('41.1496° N, 8.6000° L');
    expect(formatCoordinates(null, 1)).toBe('Coordenadas não informadas');
    expect(mapUrl(1, 2)).toContain('mlat=1&mlon=2');
  });

  it('calcula páginas com limite e formata números', () => {
    expect(totalPages(0)).toBe(1);
    expect(totalPages(21)).toBe(2);
    expect(totalPages(100000)).toBe(500);
    expect(formatNumber(1234)).toBe('1.234');
  });

  it('filtra instituições localmente', () => {
    const items = mapResponse(rorFixture).items;
    expect(filterInstitutes(items, '')).toHaveLength(3);
    expect(filterInstitutes(items, 'usp').map((i) => i.rorId)).toEqual(['036rp1748']);
    expect(filterInstitutes(items, 'porto')).toHaveLength(1);
    expect(filterInstitutes(items, 'sao paulo')).toHaveLength(1);
    expect(filterInstitutes([savedInstitute], 'fiocruz')).toHaveLength(1);
  });

  it('valida listas salvas e conta por tipo', () => {
    expect(isInstituteList([savedInstitute])).toBe(true);
    expect(isInstituteList([{ id: 1 }])).toBe(false);
    expect(isInstituteList(null)).toBe(false);
    const counts = countByType([savedInstitute, ...mapResponse(rorFixture).items]);
    expect(counts[0]).toEqual({ label: 'Ensino', count: 2 });
  });
});
