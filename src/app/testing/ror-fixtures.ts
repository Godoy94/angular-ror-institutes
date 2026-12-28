import { Institute, RorResponse } from '../models/ror.models';

export const rorFixture: RorResponse = {
  number_of_results: 553,
  items: [
    {
      id: 'https://ror.org/036rp1748',
      names: [
        { value: 'USP', types: ['acronym'], lang: 'pt' },
        { value: 'Universidade de São Paulo', types: ['ror_display', 'label'], lang: 'pt' },
        { value: 'University of Sao Paulo', types: ['alias'], lang: 'en' },
      ],
      links: [
        { type: 'website', value: 'http://www5.usp.br/' },
        { type: 'wikipedia', value: 'http://en.wikipedia.org/wiki/University_of_S%C3%A3o_Paulo' },
      ],
      locations: [
        {
          geonames_details: {
            country_code: 'BR',
            country_name: 'Brazil',
            country_subdivision_name: 'São Paulo',
            continent_name: 'South America',
            lat: -23.5475,
            lng: -46.63611,
            name: 'São Paulo',
          },
        },
      ],
      types: ['education', 'funder'],
      status: 'active',
      established: 1934,
      domains: [],
      relationships: [{ id: 'https://ror.org/abc', label: 'Hospital Universitário', type: 'child' }],
    },
    {
      id: 'https://ror.org/05gcc7w19',
      names: [{ value: 'Universidade Fernando Pessoa', types: ['label'], lang: 'pt' }],
      links: [],
      locations: [
        {
          geonames_details: {
            country_code: 'PT',
            country_name: 'Portugal',
            country_subdivision_name: 'Porto',
            lat: 41.14961,
            lng: -8.61099,
            name: 'Porto',
          },
        },
      ],
      types: ['education'],
      status: 'active',
      established: null,
    },
    {
      id: 'https://ror.org/000000001',
      names: [],
      status: 'inactive',
    },
  ],
  meta: {
    countries: [
      { id: 'pt', title: 'Portugal', count: 235 },
      { id: 'br', title: 'Brazil', count: 242 },
    ],
    types: [
      { id: 'funder', title: 'funder', count: 145 },
      { id: 'education', title: 'education', count: 483 },
    ],
  },
};

export const emptyRorFixture: RorResponse = { number_of_results: 0, items: [], meta: { countries: [], types: [] } };

export const savedInstitute: Institute = {
  id: 'https://ror.org/02k5swt12',
  rorId: '02k5swt12',
  name: 'Fundação Oswaldo Cruz',
  acronym: 'Fiocruz',
  aliases: [],
  types: ['government', 'facility'],
  status: 'active',
  established: 1900,
  countryCode: 'BR',
  countryName: 'Brasil',
  city: 'Rio de Janeiro',
  region: 'Rio de Janeiro',
  continent: 'South America',
  lat: -22.90642,
  lng: -43.18223,
  website: 'https://portal.fiocruz.br/',
  wikipedia: null,
  domains: [],
  relationships: [],
};
