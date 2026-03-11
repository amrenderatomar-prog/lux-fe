import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    userDetails: {},
    warehouseAddressData: [],
};

const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        setUserDetails: (state, action) => {
            const { data } = action.payload;
            state.userDetails = data;
        },
        warehouseAddresses: (state, action) => {
            const { data } = action.payload;
            state.warehouseAddressData = data;
        },
    },
});

export const { setUserDetails, warehouseAddresses } = userSlice.actions;
export default userSlice.reducer;
