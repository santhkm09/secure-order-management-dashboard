import {render,screen,fireEvent} from '@testing-library/react';import {Provider} from 'react-redux';import {MemoryRouter} from 'react-router-dom';import {configureStore} from '@reduxjs/toolkit';import {it,expect} from 'vitest';import auth from '../features/auth/authSlice';import orders from '../features/orders/ordersSlice';import LoginPage from './LoginPage';

function renderLogin(initialState={}) {
  const store = configureStore({
    reducer: { auth, orders },
    preloadedState: { auth: { token: null, email: null, role: null, loading: false, error: null, ...initialState }, orders: { items: [], selected: null, loading: false, error: null } }
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </Provider>
  );
}

it('renders login form', () => {
  renderLogin();
  expect(screen.getByRole('heading', { name: /secure orders/i })).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: /^sign in$/i }).length).toBe(2);
  expect(screen.getByRole('button', { name: /^register$/i })).toBeInTheDocument();
});

it('shows validation feedback for invalid credentials', () => {
  renderLogin();
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'not-an-email' } });
  fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'short' } });
  fireEvent.click(screen.getAllByRole('button', { name: /^sign in$/i })[1]);

  expect(screen.getByText(/please enter a valid email/i)).toBeInTheDocument();
  expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument();
});

it('shows register fields and strong password validation', () => {
  renderLogin();
  fireEvent.click(screen.getAllByRole('button', { name: /^register$/i })[0]);

  expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'user@example.com' } });
  fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'weakpass123' } });
  fireEvent.click(screen.getAllByRole('button', { name: /^register$/i })[1]);

  expect(screen.getByText(/name is required/i)).toBeInTheDocument();
  expect(screen.getByText(/password must be at least 12 characters|password must include uppercase/i)).toBeInTheDocument();
});

