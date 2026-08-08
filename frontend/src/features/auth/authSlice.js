import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  token: localStorage.getItem("token"),
  email: localStorage.getItem("email"),
  role: localStorage.getItem("role"),
  loading: false,
  error: null,
};
const s = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginRequested: (x) => {
      x.loading = true;
      x.error = null;
    },
    registerRequested: (x) => {
      x.loading = true;
      x.error = null;
    },
    authSucceeded: (x, a) => {
      Object.assign(x, a.payload, { loading: false });
      Object.entries(a.payload).forEach(([k, v]) => localStorage.setItem(k, v));
    },
    authFailed: (x, a) => {
      x.loading = false;
      x.error = a.payload;
    },
    logout: (x) => {
      x.token = x.email = x.role = null;
      localStorage.clear();
    },
  },
});
export const {
  loginRequested,
  registerRequested,
  authSucceeded,
  authFailed,
  logout,
} = s.actions;
export default s.reducer;
