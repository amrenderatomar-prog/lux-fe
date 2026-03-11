import { combineReducers } from '@reduxjs/toolkit';

// Example slice reducer - you'll add your actual reducers here
const initialState = {};

const exampleReducer = (state = initialState, action) => {
    switch (action.type) {
        default:
            return state;
    }
};

const rootReducer = combineReducers({
    example: exampleReducer,
    // Add other reducers here as needed
});

export default rootReducer;
