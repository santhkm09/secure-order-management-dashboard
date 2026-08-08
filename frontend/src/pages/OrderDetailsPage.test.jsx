import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { expect, it, vi } from 'vitest';
import auth from '../features/auth/authSlice';
import orders from '../features/orders/ordersSlice';
import OrderDetailsPage from './OrderDetailsPage';

function renderDetailsPage(role = 'CUSTOMER') {
	const store = configureStore({
		reducer: { auth, orders },
		preloadedState: {
			auth: { token: 'token', email: 'user@example.com', role, loading: false, error: null },
			orders: {
				items: [],
				selected: {
					id: 1,
					customerName: 'Ada Lovelace',
					productName: 'Keyboard',
					quantity: 2,
					unitPrice: 120,
					totalPrice: 240,
					status: 'NEW',
					createdAt: '2026-08-04T06:00:00Z',
					updatedAt: '2026-08-04T06:30:00Z',
					ownerEmail: 'user@example.com'
				},
				loading: false,
				error: null
			}
		}
	});

	return render(
		<Provider store={store}>
			<MemoryRouter initialEntries={['/orders/1']}>
				<Routes>
					<Route path="/orders/:id" element={<OrderDetailsPage />} />
				</Routes>
			</MemoryRouter>
		</Provider>
	);
}

it('renders explicit labels and formatted values', () => {
	renderDetailsPage();
	expect(screen.getByText(/Customer:/i)).toBeInTheDocument();
	expect(screen.getByText(/Product:/i)).toBeInTheDocument();
	expect(screen.getByText(/Total:/i)).toBeInTheDocument();
	expect(screen.getByText(/\$240\.00/i)).toBeInTheDocument();
});

it('renders controls for update, status change, and delete', () => {
	vi.spyOn(window, 'confirm').mockReturnValue(false);
	renderDetailsPage('ADMIN');
	expect(screen.getByRole('button', { name: /save details/i })).toBeInTheDocument();
	expect(screen.getByRole('button', { name: /update status/i })).toBeInTheDocument();
	expect(screen.getByRole('button', { name: /delete order/i })).toBeInTheDocument();
});

it('shows cancel action for customer and hides admin-only controls', () => {
	renderDetailsPage('CUSTOMER');
	expect(screen.getByRole('button', { name: /cancel order/i })).toBeInTheDocument();
	expect(screen.queryByRole('button', { name: /update status/i })).not.toBeInTheDocument();
	expect(screen.queryByRole('button', { name: /delete order/i })).not.toBeInTheDocument();
});

it('shows success toast when update succeeds', () => {
	const store = configureStore({
		reducer: { auth, orders },
		preloadedState: {
			auth: { token: 'token', email: 'user@example.com', role: 'CUSTOMER', loading: false, error: null },
			orders: {
				items: [],
				selected: {
					id: 1,
					customerName: 'Ada Lovelace',
					productName: 'Keyboard',
					quantity: 2,
					unitPrice: 120,
					totalPrice: 240,
					status: 'NEW',
					createdAt: '2026-08-04T06:00:00Z',
					updatedAt: '2026-08-04T06:30:00Z',
					ownerEmail: 'user@example.com'
				},
				loading: false,
				error: null,
				successMessage: 'Order updated'
			}
		}
	});

	render(
		<Provider store={store}>
			<MemoryRouter initialEntries={['/orders/1']}>
				<Routes>
					<Route path="/orders/:id" element={<OrderDetailsPage />} />
				</Routes>
			</MemoryRouter>
		</Provider>
	);

	expect(screen.getByText('Order updated')).toBeInTheDocument();
});

it('shows spinner while order details are loading', () => {
	const store = configureStore({
		reducer: { auth, orders },
		preloadedState: {
			auth: { token: 'token', email: 'user@example.com', role: 'CUSTOMER', loading: false, error: null },
			orders: {
				items: [],
				selected: null,
				loading: true,
				error: null,
				successMessage: null
			}
		}
	});

	render(
		<Provider store={store}>
			<MemoryRouter initialEntries={['/orders/1']}>
				<Routes>
					<Route path="/orders/:id" element={<OrderDetailsPage />} />
				</Routes>
			</MemoryRouter>
		</Provider>
	);

	expect(screen.getByRole('status')).toBeInTheDocument();
	expect(screen.getByText(/loading order details/i)).toBeInTheDocument();
});
