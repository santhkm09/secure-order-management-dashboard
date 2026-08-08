import { call, put, takeLatest } from 'redux-saga/effects';
import api from '../../app/api';
import { actions } from './ordersSlice';

const msg = (e) => e.response?.data?.message || 'Request failed';

function* list() {
	try {
		const { data } = yield call(api.get, '/orders');
		yield put(actions.fetchOrdersSucceeded(data));
	} catch (e) {
		yield put(actions.fetchOrdersFailed(msg(e)));
	}
}

function* create(a) {
	try {
		const { data } = yield call(api.post, '/orders', a.payload);
		yield put(actions.createOrderSucceeded(data));
	} catch (e) {
		yield put(actions.createOrderFailed(msg(e)));
	}
}

function* one(a) {
	try {
		const { data } = yield call(api.get, `/orders/${a.payload}`);
		yield put(actions.fetchOrderSucceeded(data));
	} catch (e) {
		yield put(actions.fetchOrderFailed(msg(e)));
	}
}

function* updateOrder(a) {
	try {
		const { id, ...payload } = a.payload;
		const { data } = yield call(api.put, `/orders/${id}`, payload);
		yield put(actions.updateOrderSucceeded(data));
	} catch (e) {
		yield put(actions.updateOrderFailed(msg(e)));
	}
}

function* changeStatus(a) {
	try {
		const { id, status } = a.payload;
		const { data } = yield call(api.patch, `/orders/${id}/status`, { status });
		yield put(actions.changeOrderStatusSucceeded(data));
	} catch (e) {
		yield put(actions.changeOrderStatusFailed(msg(e)));
	}
}

function* deleteOrder(a) {
	try {
		yield call(api.delete, `/orders/${a.payload}`);
		yield put(actions.deleteOrderSucceeded(a.payload));
	} catch (e) {
		yield put(actions.deleteOrderFailed(msg(e)));
	}
}

function* cancelOrder(a) {
	try {
		const { data } = yield call(api.post, `/orders/${a.payload}/cancel`);
		yield put(actions.cancelOrderSucceeded(data));
	} catch (e) {
		yield put(actions.cancelOrderFailed(msg(e)));
	}
}

export default function* ordersSaga() {
	yield takeLatest(actions.fetchOrdersRequested.type, list);
	yield takeLatest(actions.createOrderRequested.type, create);
	yield takeLatest(actions.fetchOrderRequested.type, one);
	yield takeLatest(actions.updateOrderRequested.type, updateOrder);
	yield takeLatest(actions.changeOrderStatusRequested.type, changeStatus);
	yield takeLatest(actions.cancelOrderRequested.type, cancelOrder);
	yield takeLatest(actions.deleteOrderRequested.type, deleteOrder);
}
