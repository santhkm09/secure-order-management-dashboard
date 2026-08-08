import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { expect, it } from 'vitest';
import auth from '../features/auth/authSlice';
import orders from '../features/orders/ordersSlice';
import OrdersPage from './OrdersPage';

function renderOrders(ordersState = {}) {
  const store = configureStore({
    reducer: { auth, orders },
    preloadedState: {
      auth: { token: 'token', email: 'user@example.com', role: 'USER', loading: false, error: null },
      orders: {
        items: {
          content: [
            {
              id: 1,
              customerName: 'Ada Lovelace',
              productName: 'Keyboard',
              quantity: 2,
              unitPrice: 120,
              totalPrice: 240,
              status: 'NEW'
            },
            {
              id: 2,
              customerName: 'Grace Hopper',
              productName: 'Mouse',
              quantity: 1,
              unitPrice: 40,
              totalPrice: 40,
              status: 'PAID'
            }
          ]
        },
        selected: null,
        loading: false,
        error: null,
        successMessage: null,
        ...ordersState
      }
    }
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <OrdersPage />
      </MemoryRouter>
    </Provider>
  );
}

it('renders orders from a paged backend response', () => {
  renderOrders();
  expect(screen.getByRole('columnheader', { name: /id/i })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: /customer/i })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: /product/i })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: /qty/i })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: /price/i })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: /total/i })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: /status/i })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: /action/i })).toBeInTheDocument();
  expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
  expect(screen.getByText('Keyboard')).toBeInTheDocument();
});

it('filters orders by search text and status', () => {
  renderOrders();

  fireEvent.change(screen.getByLabelText(/search orders/i), { target: { value: 'mouse' } });
  expect(screen.getByText('Grace Hopper')).toBeInTheDocument();
  expect(screen.queryByText('Ada Lovelace')).not.toBeInTheDocument();

  fireEvent.change(screen.getByLabelText(/^status$/i), { target: { value: 'PROCESSING' } });
  expect(screen.getByText('Grace Hopper')).toBeInTheDocument();
  expect(screen.queryByText('Ada Lovelace')).not.toBeInTheDocument();
});

it('shows success toast when message exists', () => {
  const store = configureStore({
    reducer: { auth, orders },
    preloadedState: {
      auth: { token: 'token', email: 'user@example.com', role: 'USER', loading: false, error: null },
      orders: {
        items: [],
        selected: null,
        loading: false,
        error: null,
        successMessage: '✅ Order created successfully'
      }
    }
  });

  render(
    <Provider store={store}>
      <MemoryRouter>
        <OrdersPage />
      </MemoryRouter>
    </Provider>
  );

  expect(screen.getByText('✅ Order created successfully')).toBeInTheDocument();
});

it('shows custom validation messages on create', () => {
  renderOrders();

  fireEvent.change(screen.getByLabelText(/quantity/i), { target: { value: '0' } });
  fireEvent.click(screen.getByRole('button', { name: /create/i }));

  expect(screen.getByText('Customer name is required')).toBeInTheDocument();
  expect(screen.getByText('Product name is required')).toBeInTheDocument();
  expect(screen.getByText('Quantity must be greater than zero')).toBeInTheDocument();
});

it('shows loading text while initial orders request is in progress', () => {
  renderOrders({ items: [], loading: true });
  expect(screen.getByText('Loading orders...')).toBeInTheDocument();
});
