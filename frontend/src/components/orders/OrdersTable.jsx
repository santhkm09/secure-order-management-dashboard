import { Link } from 'react-router-dom';
import { formatCurrency, normalizeStatus } from './orderUtils';

export default function OrdersTable({ orders }) {
  return (
    <div className="table-wrap">
      <table className="orders-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Customer</th>
            <th>Product</th>
            <th>Qty</th>
            <th>Price</th>
            <th>Total</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const total = order.totalPrice ?? Number(order.quantity || 0) * Number(order.unitPrice || 0);
            const displayStatus = normalizeStatus(order.status);

            return (
              <tr key={order.id}>
                <td>{order.id}</td>
                <td>{order.customerName}</td>
                <td>{order.productName}</td>
                <td>{order.quantity}</td>
                <td>{formatCurrency(order.unitPrice)}</td>
                <td>{formatCurrency(total)}</td>
                <td><span className={`status status-${displayStatus.toLowerCase()}`}>{displayStatus}</span></td>
                <td>
                  <Link className="table-action" to={`/orders/${order.id}`}>
                    View
                  </Link>
                </td>
              </tr>
            );
          })}
          {!orders.length && (
            <tr>
              <td colSpan="8" className="no-results">No orders match the current search/filter.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
