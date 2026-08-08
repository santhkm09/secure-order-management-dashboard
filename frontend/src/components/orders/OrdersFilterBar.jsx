import { statusOptions } from './orderUtils';

export default function OrdersFilterBar({ searchTerm, onSearchTermChange, statusFilter, onStatusFilterChange }) {
  return (
    <div className="table-controls">
      <label>
        Search orders
        <input
          aria-label="Search orders"
          value={searchTerm}
          onChange={(event) => onSearchTermChange(event.target.value)}
          placeholder="Search by customer, product, or status"
        />
      </label>
      <label>
        Status
        <select aria-label="Status" value={statusFilter} onChange={(event) => onStatusFilterChange(event.target.value)}>
          {statusOptions.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
