import { useEffect, useState } from 'react';
import { statuses } from './orderUtils';

export default function OrderStatusForm({ order, onSave, loading }) {
  const [status, setStatus] = useState('NEW');

  useEffect(() => {
    if (order?.status) setStatus(order.status);
  }, [order]);

  const onSubmit = (event) => {
    event.preventDefault();
    onSave(status);
  };

  return (
    <form className="card" onSubmit={onSubmit}>
      <h2>Change status</h2>
      <label>
        Status
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          {statuses.map((entry) => (
            <option value={entry} key={entry}>{entry}</option>
          ))}
        </select>
      </label>
      <button type="submit" disabled={loading}>Update status</button>
    </form>
  );
}
