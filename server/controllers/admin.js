import User from "../models/User.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import { AppError } from "../utils/errors.js";
export async function stats(req, res) {
  const [users, products, orders] = await Promise.all([
    User.countDocuments({ role: "customer" }),
    Product.find(),
    Order.find(),
  ]);
  const valid = orders.filter((o) => o.status !== "Cancelled");
  res.json({
    customers: users,
    products: products.length,
    orders: orders.length,
    revenue: valid.reduce((s, o) => s + o.total, 0),
    lowStock: products.filter(
      (p) => p.variants.reduce((s, v) => s + v.stock, 0) <= 5,
    ).length,
    salesByDay: Object.entries(
      valid.reduce((a, o) => {
        const d = o.createdAt.toISOString().slice(0, 10);
        a[d] = (a[d] || 0) + o.total;
        return a;
      }, {}),
    )
      .map(([date, total]) => ({ date, total }))
      .sort((a, b) => a.date.localeCompare(b.date)),
  });
}
export async function customers(req, res) {
  res.json(
    await User.find({ role: "customer" })
      .select("-password")
      .sort({ createdAt: -1 }),
  );
}
export async function customerDelete(req, res) {
  const u = await User.findOne({ _id: req.params.id, role: "customer" });
  if (!u) throw new AppError("Customer not found", 404);
  if (await Order.exists({ user: u.id }))
    throw new AppError("Customer has orders and cannot be deleted", 409);
  await u.deleteOne();
  res.json({ message: "Customer deleted" });
}
