import * as orderService from "../services/order.service.js";

/** POST /api/orders: { customer: { name, phone, address, city, pincode }, items: [{ productId, size, quantity }] } */
export async function create(req, res) {
  const { customer, items } = req.body ?? {};
  res.status(201).json(await orderService.placeOrder({ customer, items }));
}

/** GET /api/orders/:id */
export async function getOne(req, res) {
  res.json(await orderService.findById(req.params.id));
}
