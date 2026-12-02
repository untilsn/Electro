import {
  cancelMyOrder,
  createOrder,
  getAdminOrderById,
  getAdminOrders,
  getMyOrder,
  getMyOrders,
  updateOrderPayment,
  updateOrderStatus,
} from "../services/order.service.js";

// `req.user` do middleware authenticate gắn vào

/* ---------- Client ---------- */

export const createOrderController = async (req, res, next) => {
  try {
    const order = await createOrder(req.user._id, req.body);

    return res.status(201).json({
      success: true,
      message: "Đặt hàng thành công!",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyOrdersController = async (req, res, next) => {
  try {
    const { items, pagination, summary } = await getMyOrders(req.user._id, req.validated.query);

    return res.status(200).json({ success: true, data: items, pagination, summary });
  } catch (error) {
    next(error);
  }
};

export const getMyOrderController = async (req, res, next) => {
  try {
    const order = await getMyOrder(req.user._id, req.params.id);

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

export const cancelMyOrderController = async (req, res, next) => {
  try {
    const order = await cancelMyOrder(req.user._id, req.params.id, req.body.reason);

    return res.status(200).json({
      success: true,
      message: "Đã hủy đơn hàng.",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

/* ---------- Admin ---------- */

export const getAdminOrdersController = async (req, res, next) => {
  try {
    const { items, pagination, summary } = await getAdminOrders(req.validated.query);

    return res.status(200).json({ success: true, data: items, pagination, summary });
  } catch (error) {
    next(error);
  }
};

export const getAdminOrderController = async (req, res, next) => {
  try {
    const order = await getAdminOrderById(req.params.id);

    return res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatusController = async (req, res, next) => {
  try {
    const order = await updateOrderStatus(req.params.id, req.body.status);

    return res.status(200).json({
      success: true,
      message: "Đã cập nhật trạng thái đơn hàng.",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrderPaymentController = async (req, res, next) => {
  try {
    const order = await updateOrderPayment(req.params.id, req.body.paymentStatus);

    return res.status(200).json({
      success: true,
      message: "Đã cập nhật trạng thái thanh toán.",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};
