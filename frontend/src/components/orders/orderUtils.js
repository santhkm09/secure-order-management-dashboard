export const statusOptions = ['All', 'NEW', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export const statuses = ['NEW', 'PAID', 'SHIPPED', 'CANCELLED'];

export const emptyOrderForm = { customerName: '', productName: '', quantity: 1, unitPrice: '' };

export const formatCurrency = (value) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value || 0));

export const normalizeStatus = (status) => {
  const raw = String(status || '').toUpperCase();
  if (raw === 'PAID') return 'PROCESSING';
  return raw;
};

export const validateOrderForm = (form) => {
  const errors = {};
  if (!form.customerName.trim()) errors.customerName = 'Customer name is required';
  if (!form.productName.trim()) errors.productName = 'Product name is required';
  if (!Number.isFinite(Number(form.quantity)) || Number(form.quantity) <= 0) {
    errors.quantity = 'Quantity must be greater than zero';
  }
  if (!Number.isFinite(Number(form.unitPrice)) || Number(form.unitPrice) <= 0) {
    errors.unitPrice = 'Unit price must be greater than zero';
  }
  return errors;
};

export const toOrderPayload = (form) => ({
  customerName: form.customerName.trim(),
  productName: form.productName.trim(),
  quantity: Number(form.quantity),
  unitPrice: Number(form.unitPrice)
});
