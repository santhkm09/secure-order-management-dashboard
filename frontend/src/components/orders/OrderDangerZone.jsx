export default function OrderDangerZone({ onCancel, onDelete, showCancel, showDelete, loading }) {
  return (
    <div className="card danger-zone">
      <h2>Danger zone</h2>
      {showCancel && (
        <>
          <p className="subtitle">You can cancel this order if the status allows it.</p>
          <button className="secondary" type="button" onClick={onCancel} disabled={loading}>Cancel order</button>
        </>
      )}
      {showDelete && (
        <>
          <p className="subtitle">Deleting an order cannot be undone.</p>
          <button className="danger" type="button" onClick={onDelete} disabled={loading}>Delete order</button>
        </>
      )}
    </div>
  );
}
