import { useEffect, useState } from 'react';
import { toOrderPayload, validateOrderForm } from './orderUtils';

export default function OrderUpdateForm({ order, onSave, loading }) {
  const [form, setForm] = useState({ customerName: '', productName: '', quantity: 1, unitPrice: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!order) return;
    setForm({
      customerName: order.customerName,
      productName: order.productName,
      quantity: order.quantity,
      unitPrice: order.unitPrice
    });
  }, [order]);

  const onSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateOrderForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    onSave(toOrderPayload(form));
    setErrors({});
  };

  return (
    <form className="card" onSubmit={onSubmit} noValidate>
      <h2>Update details</h2>
      <div>
        <label>
          Customer
          <input
            value={form.customerName}
            onChange={(event) => setForm({ ...form, customerName: event.target.value })}
            aria-invalid={Boolean(errors.customerName)}
          />
        </label>
        {errors.customerName && <p className="field-error">{errors.customerName}</p>}
      </div>
      <div>
        <label>
          Product
          <input
            value={form.productName}
            onChange={(event) => setForm({ ...form, productName: event.target.value })}
            aria-invalid={Boolean(errors.productName)}
          />
        </label>
        {errors.productName && <p className="field-error">{errors.productName}</p>}
      </div>
      <div>
        <label>
          Quantity
          <input
            type="number"
            min="1"
            value={form.quantity}
            onChange={(event) => setForm({ ...form, quantity: event.target.value })}
            aria-invalid={Boolean(errors.quantity)}
          />
        </label>
        {errors.quantity && <p className="field-error">{errors.quantity}</p>}
      </div>
      <div>
        <label>
          Unit price
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={form.unitPrice}
            onChange={(event) => setForm({ ...form, unitPrice: event.target.value })}
            aria-invalid={Boolean(errors.unitPrice)}
          />
        </label>
        {errors.unitPrice && <p className="field-error">{errors.unitPrice}</p>}
      </div>
      <button type="submit" disabled={loading}>Save details</button>
    </form>
  );
}
