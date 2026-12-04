
import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
    name: "auth",
    initialState: {
        user: null,
        isAuthenticated: false
    },
    reducers: {
        setCredentials: (state, action) => {
            state.user = action.payload;
            state.isAuthenticated = true;
        },
        clearCredentials: (state) => {
            state.user = null;
            state.isAuthenticated = false;
        }
    }
});

export const { setCredentials, clearCredentials } = authSlice.actions;

export default authSlice.reducer;
