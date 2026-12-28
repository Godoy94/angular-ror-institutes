import {
  FacetOption,
  Institute,
  RorFacetItem,
  RorOrganization,
  InstituteResult,
  RorResponse,
} from '../models/ror.models';

export const PAGE_SIZE = 20;

export const SUGGESTIONS = ['universidade', 'instituto', 'fundação', 'hospital', 'observatório', 'Fiocruz'];

export const TYPE_LABELS: Record<string, string> = {
  education: 'Ensino',
  healthcare: 'Saúde',
  company: 'Empresa',
  archive: 'Arquivo',
  nonprofit: 'Sem fins lucrativos',
  government: 'Governo',
  facility: 'Instalação de pesquisa',
  other: 'Outro',
  funder: 'Financiador',
};

export const STATUS_LABELS: Record<string, string> = {
  active: 'Ativa',
  inactive: 'Inativa',
  withdrawn: 'Retirada',
};

const COUNTRY_LABELS: Record<string, string> = {
  br: 'Brasil',
  pt: 'Portugal',
  es: 'Espanha',
  ao: 'Angola',
  mz: 'Moçambique',
  cv: 'Cabo Verde',
  gw: 'Guiné-Bissau',
  tl: 'Timor-Leste',
  mo: 'Macau',
  st: 'São Tomé e Príncipe',
  us: 'Estados Unidos',
  gb: 'Reino Unido',
  fr: 'França',
  de: 'Alemanha',
  it: 'Itália',
  ar: 'Argentina',
  cl: 'Chile',
  co: 'Colômbia',
  mx: 'México',
  uy: 'Uruguai',
  py: 'Paraguai',
  pe: 'Peru',
  ca: 'Canadá',
  jp: 'Japão',
  cn: 'China',
  in: 'Índia',
  au: 'Austrália',
  nl: 'Países Baixos',
  ch: 'Suíça',
  se: 'Suécia',
  za: 'África do Sul',
};

export function typeLabel(type: string): string {
  return TYPE_LABELS[type] ?? type;
}

export function statusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

export function countryLabel(code: string, fallback: string): string {
  return COUNTRY_LABELS[code.toLowerCase()] ?? fallback;
}

export function flagEmoji(code: string): string {
  const cc = code.toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) return '🏳️';
  return String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

export function normalize(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

export function shortId(id: string): string {
  return id.replace(/^https?:\/\/ror\.org\//, '');
}

export function displayName(org: RorOrganization): string {
  const names = org.names ?? [];
  return (
    names.find((n) => n.types?.includes('ror_display'))?.value ??
    names.find((n) => n.types?.includes('label'))?.value ??
    names[0]?.value ??
    'Nome não informado'
  );
}

export function mapOrganization(org: RorOrganization): Institute {
  const names = org.names ?? [];
  const name = displayName(org);
  const geo = org.locations?.[0]?.geonames_details;
  const links = org.links ?? [];
  return {
    id: org.id,
    rorId: shortId(org.id),
    name,
    acronym: names.find((n) => n.types?.includes('acronym'))?.value ?? null,
    aliases: names.filter((n) => n.types?.includes('alias') && n.value !== name).map((n) => n.value),
    types: org.types ?? [],
    status: org.status ?? 'unknown',
    established: org.established ?? null,
    countryCode: (geo?.country_code ?? '').toUpperCase(),
    countryName: geo?.country_name ? countryLabel(geo.country_code ?? '', geo.country_name) : 'País não informado',
    city: geo?.name ?? 'Cidade não informada',
    region: geo?.country_subdivision_name ?? null,
    continent: geo?.continent_name ?? null,
    lat: typeof geo?.lat === 'number' ? geo.lat : null,
    lng: typeof geo?.lng === 'number' ? geo.lng : null,
    website: links.find((l) => l.type === 'website')?.value ?? null,
    wikipedia: links.find((l) => l.type === 'wikipedia')?.value ?? null,
    domains: org.domains ?? [],
    relationships: org.relationships ?? [],
  };
}

export function mapCountries(facets: RorFacetItem[] | undefined): FacetOption[] {
  return (facets ?? [])
    .map((f) => ({ id: f.id.toUpperCase(), label: countryLabel(f.id, f.title), count: f.count }))
    .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
}

export function mapTypes(facets: RorFacetItem[] | undefined): FacetOption[] {
  return (facets ?? [])
    .map((f) => ({ id: f.id, label: typeLabel(f.id), count: f.count }))
    .sort((a, b) => b.count - a.count);
}

export function mapResponse(response: RorResponse): InstituteResult {
  return {
    total: response?.number_of_results ?? 0,
    items: (response?.items ?? []).filter((o) => !!o?.id).map(mapOrganization),
    countries: mapCountries(response?.meta?.countries),
    types: mapTypes(response?.meta?.types),
  };
}

export function buildFilter(country: string, type: string): string {
  const parts: string[] = [];
  if (country) parts.push(`country.country_code:${country.toUpperCase()}`);
  if (type) parts.push(`types:${type}`);
  return parts.join(',');
}

export function formatCoordinates(lat: number | null, lng: number | null): string {
  if (lat === null || lng === null) return 'Coordenadas não informadas';
  const latText = `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'}`;
  const lngText = `${Math.abs(lng).toFixed(4)}° ${lng >= 0 ? 'L' : 'O'}`;
  return `${latText}, ${lngText}`;
}

export function mapUrl(lat: number, lng: number): string {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=12/${lat}/${lng}`;
}

export function totalPages(total: number, pageSize = PAGE_SIZE): number {
  // A API do ROR limita a paginação às primeiras páginas de resultados.
  return Math.max(1, Math.min(Math.ceil(total / pageSize), 500));
}

export function formatNumber(value: number): string {
  return value.toLocaleString('pt-BR');
}

export function filterInstitutes(items: Institute[], term: string): Institute[] {
  const q = normalize(term).toLocaleLowerCase('pt-BR');
  if (!q) return items;
  return items.filter((i) =>
    [i.name, i.acronym ?? '', i.city, i.countryName, i.rorId, ...i.aliases]
      .join(' ')
      .toLocaleLowerCase('pt-BR')
      .includes(q),
  );
}

export function isInstituteList(value: unknown): value is Institute[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        !!item &&
        typeof item === 'object' &&
        typeof (item as Institute).id === 'string' &&
        typeof (item as Institute).name === 'string' &&
        Array.isArray((item as Institute).types),
    )
  );
}

export function countByType(items: Institute[]): { label: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const item of items) for (const t of item.types) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()]
    .map(([type, count]) => ({ label: typeLabel(type), count }))
    .sort((a, b) => b.count - a.count);
}
