import { formatCurrency } from './orderUtils';

const formatDate = (value) => {
  if (!value) return '-';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '-';
  return parsed.toLocaleString();
};

export default function OrderSummary({ order }) {
  return (
    <section className="detail-grid">
      <p><strong>Customer:</strong> {order.customerName}</p>
      <p><strong>Product:</strong> {order.productName}</p>
      <p><strong>Quantity:</strong> {order.quantity}</p>
      <p><strong>Unit Price:</strong> {formatCurrency(order.unitPrice)}</p>
      <p><strong>Total:</strong> {formatCurrency(order.totalPrice)}</p>
      <p><strong>Status:</strong> {order.status}</p>
      <p><strong>Created:</strong> {formatDate(order.createdAt)}</p>
      <p><strong>Updated:</strong> {formatDate(order.updatedAt)}</p>
      <p><strong>Owner:</strong> {order.ownerEmail}</p>
    </section>
  );
}
