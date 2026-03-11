import { baseApi } from '../../../services/baseApi';
import { INVOICEANDPAYMEMT, ORDERS } from '../../../services/endPoint';
import { METHOD } from '../../../constants';

export const InvoicesAndPaymentApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getInvoice: builder.query({
            query: ({ params = '', isUserFromIndia } = {}) => {
                const selectedCurrency = !isUserFromIndia ? 'usd' : 'inr';
                console.log('isUserFromIndia', isUserFromIndia);
                return {
                    url: `${ORDERS}/user-invoices${params}`,
                    headers: {
                        ...(selectedCurrency === 'usd' && {
                            currency: 'DOLLARS',
                        }),
                    },
                };
            },
        }),
        getInvoiceDetail: builder.query({
            query: (invoiceId) => ({
                url: `${ORDERS}/${invoiceId}`,
                method: METHOD.GET,
            }),
        }),
    }),
    overrideExisting: false,
});

export const { useGetInvoiceQuery, useGetInvoiceDetailQuery } = InvoicesAndPaymentApi;
