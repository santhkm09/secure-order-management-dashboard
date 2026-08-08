import { useState } from 'react';
import { emptyOrderForm, toOrderPayload, validateOrderForm } from './orderUtils';

export default function CreateOrderForm({ onCreate }) {
  const [form, setForm] = useState(emptyOrderForm);
  const [errors, setErrors] = useState({});

  const onSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateOrderForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    onCreate(toOrderPayload(form));
    setForm(emptyOrderForm);
    setErrors({});
  };

  return (
    <form className="card" noValidate onSubmit={onSubmit}>
      <h2>Create order</h2>

      {['customerName', 'productName', 'quantity', 'unitPrice'].map((key) => (
        <div key={key}>
          <label>
            {key}
            <input
              value={form[key]}
              type={['quantity', 'unitPrice'].includes(key) ? 'number' : 'text'}
              onChange={(event) => setForm({ ...form, [key]: event.target.value })}
              aria-invalid={Boolean(errors[key])}
            />
          </label>
          {errors[key] && <p className="field-error">{errors[key]}</p>}
        </div>
      ))}

      <p className="subtitle">
        Your order will be created securely and start in the <strong>New</strong> state.
      </p>
      <button type="submit">Create</button>
    </form>
  );
}
