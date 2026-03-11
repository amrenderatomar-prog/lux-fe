import { METHOD } from '../../constants';
import { baseApi } from '../../services/baseApi';
import { GET_SHIPMENT_TRACKING, GET_CSV_FILE_DOWNLOAD } from '../../services/endPoint';

export const shippmentTrackingApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getShippmentTracking: builder.query({
            query: (params) => ({
                url: GET_SHIPMENT_TRACKING,
                method: METHOD.GET,
                params,
            }),
        }),
        getShipmentKpi: builder.query({
            query: ({ range }) => ({
                url: 'parcels/shipment-kpi',
                method: METHOD.GET,
                params: { range },
            }),
        }),
    }),


    overrideExisting: false,
});

export const csvDownloadApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getCsvDownload: builder.query({
            query: (params) => ({
                url: GET_CSV_FILE_DOWNLOAD,
                method: METHOD.GET,
            }),
        }),
    }),
});


export const { useGetShippmentTrackingQuery, useGetCsvDownloadQuery, useGetShipmentKpiQuery } = shippmentTrackingApi;
