import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { actions } from '../features/orders/ordersSlice';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import SuccessToast from '../components/ui/SuccessToast';
import OrderSummary from '../components/orders/OrderSummary';
import OrderUpdateForm from '../components/orders/OrderUpdateForm';
import OrderStatusForm from '../components/orders/OrderStatusForm';
import OrderDangerZone from '../components/orders/OrderDangerZone';

export default function OrderDetailsPage() {
	const { id } = useParams();
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const auth = useSelector((s) => s.auth);
	const orders = useSelector((s) => s.orders);
	const [deleteRequested, setDeleteRequested] = useState(false);

	useEffect(() => {
		dispatch(actions.fetchOrderRequested(id));
	}, [dispatch, id]);

	useEffect(() => {
		if (!deleteRequested) return;
		if (orders.loading) return;
		if (!orders.error) navigate('/');
		setDeleteRequested(false);
	}, [deleteRequested, orders.loading, orders.error, navigate]);

	useEffect(() => {
		if (!orders.successMessage) return undefined;
		const timeout = setTimeout(() => dispatch(actions.clearSuccessMessage()), 3000);
		return () => clearTimeout(timeout);
	}, [dispatch, orders.successMessage]);

	if (!orders.selected) {
		return (
			<main className="container">
				<LoadingSpinner label="Loading order details..." />
			</main>
		);
	}

	const onUpdateDetails = (payload) => {
		dispatch(
			actions.updateOrderRequested({
				id: orders.selected.id,
				...payload
			})
		);
	};

	const onChangeStatus = (status) => {
		dispatch(actions.changeOrderStatusRequested({ id: orders.selected.id, status }));
	};

	const onDelete = () => {
		if (!window.confirm('Delete this order permanently?')) return;
		setDeleteRequested(true);
		dispatch(actions.deleteOrderRequested(orders.selected.id));
	};

	const onCancel = () => {
		if (!window.confirm('Cancel this order?')) return;
		dispatch(actions.cancelOrderRequested(orders.selected.id));
	};

	const currentStatus = String(orders.selected.status || '').toUpperCase();
	const canCancel = ['NEW', 'PAID', 'PROCESSING'].includes(currentStatus);
	const isAdmin = auth.role === 'ADMIN';

	return (
		<main className="container">
			<Link to="/">← Back</Link>
			<SuccessToast message={orders.successMessage} />
			<div className="card detail-card">
				<h1>Order #{orders.selected.id}</h1>

				<OrderSummary order={orders.selected} />

				<section className="detail-actions">
					<OrderUpdateForm order={orders.selected} onSave={onUpdateDetails} loading={orders.loading} />
					{isAdmin && <OrderStatusForm order={orders.selected} onSave={onChangeStatus} loading={orders.loading} />}
					<OrderDangerZone
						onCancel={onCancel}
						onDelete={onDelete}
						showCancel={canCancel}
						showDelete={isAdmin}
						loading={orders.loading}
					/>
				</section>

				{orders.error && <p className="error">{orders.error}</p>}
			</div>
		</main>
	);
}
