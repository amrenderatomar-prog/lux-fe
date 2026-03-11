import { countriesBaseApi } from './countriesBaseApi';

export const countriesApi = countriesBaseApi.injectEndpoints({
    endpoints: (builder) => ({
        getAllCountries: builder.query({
            query: () => '/countries',
        }),
        getStates: builder.query({
            query: (isoCode) => `/countries/${isoCode}/states`,
        }),
        getCities: builder.query({
            query: ({ countryCode, stateCode }) =>
                `/countries/${countryCode}/states/${stateCode}/cities`,
        }),
    }),
    overrideExisting: false,
});

export const { useGetAllCountriesQuery, useGetStatesQuery, useGetCitiesQuery } = countriesApi;
