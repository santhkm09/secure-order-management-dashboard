import { createSlice } from "@reduxjs/toolkit";

const normalizeItems = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.content)) return payload.content;
  return [];
};

const updateItemInList = (items, updated) =>
  items.map((item) => (item.id === updated.id ? updated : item));

const s = createSlice({
  name: "orders",
  initialState: {
    items: [],
    selected: null,
    loading: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    fetchOrdersRequested: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchOrdersSucceeded: (state, action) => {
      state.loading = false;
      state.items = normalizeItems(action.payload);
    },
    fetchOrdersFailed: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    createOrderRequested: (state) => {
      state.loading = true;
      state.error = null;
    },
    createOrderSucceeded: (state, action) => {
      state.loading = false;
      state.items = [action.payload, ...state.items];
      state.successMessage = "✅ Order created successfully";
    },
    createOrderFailed: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    fetchOrderRequested: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchOrderSucceeded: (state, action) => {
      state.loading = false;
      state.selected = action.payload;
    },
    fetchOrderFailed: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    updateOrderRequested: (state) => {
      state.loading = true;
      state.error = null;
    },
    updateOrderSucceeded: (state, action) => {
      state.loading = false;
      state.selected = action.payload;
      state.items = updateItemInList(state.items, action.payload);
      state.successMessage = "Order updated";
    },
    updateOrderFailed: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    changeOrderStatusRequested: (state) => {
      state.loading = true;
      state.error = null;
    },
    changeOrderStatusSucceeded: (state, action) => {
      state.loading = false;
      state.selected = action.payload;
      state.items = updateItemInList(state.items, action.payload);
      state.successMessage = "Status updated successfully";
    },
    changeOrderStatusFailed: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    cancelOrderRequested: (state) => {
      state.loading = true;
      state.error = null;
    },
    cancelOrderSucceeded: (state, action) => {
      state.loading = false;
      state.selected = action.payload;
      state.items = updateItemInList(state.items, action.payload);
      state.successMessage = "Order cancelled";
    },
    cancelOrderFailed: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    deleteOrderRequested: (state) => {
      state.loading = true;
      state.error = null;
    },
    deleteOrderSucceeded: (state, action) => {
      state.loading = false;
      state.selected = null;
      state.items = state.items.filter((item) => item.id !== action.payload);
      state.successMessage = "Order deleted";
    },
    deleteOrderFailed: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    clearSuccessMessage: (state) => {
      state.successMessage = null;
    },
  },
});
export const actions = s.actions;
export default s.reducer;
