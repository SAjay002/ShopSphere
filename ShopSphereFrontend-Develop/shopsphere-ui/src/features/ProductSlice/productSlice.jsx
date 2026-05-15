import { createSlice } from "@reduxjs/toolkit";
const initialState = {
    searchQuery: ""
};

const productSlice = createSlice({
    name: 'searchProduct',
    initialState,
    reducers: {
        setSearchQuery: (state, action) =>
        {
            state.searchQuery = action.payload;
        },
        clearSearch: (state) => {
            state.searchQuery = "";
        }
    }
});

export const {setSearchQuery, clearSearch} = productSlice.actions;

export default productSlice.reducer;