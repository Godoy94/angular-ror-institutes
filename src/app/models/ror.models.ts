export interface RorName {
  lang?: string | null;
  types?: string[];
  value: string;
}

export interface RorLink {
  type: string;
  value: string;
}

export interface RorLocation {
  geonames_details?: {
    country_code?: string;
    country_name?: string;
    country_subdivision_name?: string | null;
    continent_name?: string;
    lat?: number;
    lng?: number;
    name?: string;
  };
}

export interface RorRelationship {
  id: string;
  label: string;
  type: string;
}

export interface RorOrganization {
  id: string;
  names?: RorName[];
  links?: RorLink[];
  locations?: RorLocation[];
  types?: string[];
  status?: string;
  established?: number | null;
  domains?: string[];
  relationships?: RorRelationship[];
  external_ids?: { type: string; preferred?: string | null; all?: string[] }[];
}

export interface RorFacetItem {
  id: string;
  title: string;
  count: number;
}

export interface RorResponse {
  number_of_results?: number;
  items?: RorOrganization[];
  meta?: {
    types?: RorFacetItem[];
    countries?: RorFacetItem[];
  };
}

export interface Institute {
  id: string;
  rorId: string;
  name: string;
  acronym: string | null;
  aliases: string[];
  types: string[];
  status: string;
  established: number | null;
  countryCode: string;
  countryName: string;
  city: string;
  region: string | null;
  continent: string | null;
  lat: number | null;
  lng: number | null;
  website: string | null;
  wikipedia: string | null;
  domains: string[];
  relationships: RorRelationship[];
}

export interface FacetOption {
  id: string;
  label: string;
  count: number;
}

export interface InstituteSearch {
  query: string;
  country: string;
  type: string;
  page: number;
}

export interface InstituteResult {
  total: number;
  items: Institute[];
  countries: FacetOption[];
  types: FacetOption[];
}
