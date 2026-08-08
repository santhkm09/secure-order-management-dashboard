import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { actions } from '../features/orders/ordersSlice';
import { logout } from '../features/auth/authSlice';
import CreateOrderForm from '../components/orders/CreateOrderForm';
import OrdersFilterBar from '../components/orders/OrdersFilterBar';
import OrdersTable from '../components/orders/OrdersTable';
import { normalizeStatus } from '../components/orders/orderUtils';
import SuccessToast from '../components/ui/SuccessToast';

export default function OrdersPage() {
  const dispatch = useDispatch();
  const orders = useSelector((s) => s.orders);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const orderList = Array.isArray(orders.items)
    ? orders.items
    : Array.isArray(orders.items?.content)
      ? orders.items.content
      : [];
  const showListLoading = orders.loading && orderList.length === 0;

  const query = searchTerm.trim().toLowerCase();
  const filteredOrders = orderList.filter((order) => {
    const normalized = normalizeStatus(order.status);
    const matchesSearch =
      !query ||
      String(order.customerName || '').toLowerCase().includes(query) ||
      String(order.productName || '').toLowerCase().includes(query) ||
      normalized.toLowerCase().includes(query);
    const matchesStatus = statusFilter === 'All' || normalized === statusFilter;
    return matchesSearch && matchesStatus;
  });

  useEffect(() => {
    dispatch(actions.fetchOrdersRequested());
  }, [dispatch]);

  useEffect(() => {
    if (!orders.successMessage) return undefined;
    const timeout = setTimeout(() => dispatch(actions.clearSuccessMessage()), 3000);
    return () => clearTimeout(timeout);
  }, [dispatch, orders.successMessage]);

  return (
    <main className="container">
      <header>
        <h1>Order Dashboard</h1>
        <button className="secondary" onClick={() => dispatch(logout())}>
          Logout
        </button>
      </header>
      <SuccessToast message={orders.successMessage} />

      <section className="grid">
        <CreateOrderForm onCreate={(payload) => dispatch(actions.createOrderRequested(payload))} />

        <section>
          <h2>Orders</h2>
          {orders.error && <p className="error">{orders.error}</p>}
          <OrdersFilterBar
            searchTerm={searchTerm}
            onSearchTermChange={setSearchTerm}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
          />
          {showListLoading ? <p>Loading orders...</p> : <OrdersTable orders={filteredOrders} />}
        </section>
      </section>
    </main>
  );
}
