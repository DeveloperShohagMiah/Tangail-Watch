import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  isAuthenticated: false,
  authChecked: false,
  isLoggingOut: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
      state.isAuthenticated = Boolean(action.payload);
      state.authChecked = true;
      state.isLoggingOut = false;
    },
    logoutStarted(state) {
      state.isLoggingOut = true;
    },
    clearUser(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.authChecked = true;
    },
    setAuthChecked(state) {
      state.authChecked = true;
    },
  },
});

export const { setUser, logoutStarted, clearUser, setAuthChecked } = authSlice.actions;
export const selectCurrentUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectAuthChecked = (state) => state.auth.authChecked;
export const selectIsAdmin = (state) => ['admin', 'moderator'].includes(state.auth.user?.role);
export const selectIsLoggingOut = (state) => state.auth.isLoggingOut;
export default authSlice.reducer;
