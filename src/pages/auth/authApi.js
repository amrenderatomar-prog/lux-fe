import { METHOD } from '../../constants';
import { LOGIN, REGISTER } from '../../services/endPoint';
import { baseApi } from '../../services/baseApi';

export const authApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        login: builder.mutation({
            query: (credentials) => ({
                url: LOGIN,
                method: METHOD.POST,
                body: credentials,
            }),
        }),
        register: builder.mutation({
            query: (data) => ({
                url: REGISTER,
                method: METHOD.POST,
                body: data,
            }),
        }),
    }),
    overrideExisting: false,
});

export const { useLoginMutation, useRegisterMutation } = authApi;
