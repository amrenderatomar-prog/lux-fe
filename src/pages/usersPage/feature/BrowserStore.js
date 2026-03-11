// import { METHOD } from "../../../constants";
import { BROWSER_STORE } from '../../../services/endPoint';
import { baseApi } from '../../../services/baseApi';

export const BrowserStoreApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getBrowserStoreItems: builder.query({
            query: () => BROWSER_STORE,
        }),
    }),
    overrideExisting: false,
});

export const { useGetBrowserStoreItemsQuery } = BrowserStoreApi;
