import api from './api';

const createOrder = (orderData) => {
  return api.post('/orders', orderData);
};

const getOrdersByUser = (userId) => {
  return api.get(`/orders/user/${userId}`);
};

const orderService = {
  createOrder,
  getOrdersByUser,
};

export default orderService;
