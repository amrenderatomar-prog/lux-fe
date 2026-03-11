import { configureStore } from '@reduxjs/toolkit';
import { authApi } from '../pages/auth/authApi';
import authReducer from '../pages/auth/authSlice';
import usersReducer from '../pages/usersPage/feature/userSlice';
import { countriesBaseApi } from '../services/countriesAPI/countriesBaseApi';

export const store = configureStore({
    reducer: {
        [authApi.reducerPath]: authApi.reducer,
        [countriesBaseApi.reducerPath]: countriesBaseApi.reducer,
        auth: authReducer,
        user: usersReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(authApi.middleware).concat(countriesBaseApi.middleware),
});
