import { isValidObjectId } from "mongoose";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import { AppError } from "../utils/errors.js";
const get = async (user) =>
  await Cart.findOneAndUpdate(
    { user },
    { $setOnInsert: { user, items: [] } },
    { new: true, upsert: true },
  );
export async function view(req, res) {
  const c = await get(req.user.id);
  await c.populate("items.product");
  res.json(c);
}
export async function add(req, res) {
  const { productId, variantId, quantity = 1 } = req.body;
  if (
    !isValidObjectId(productId) ||
    !isValidObjectId(variantId) ||
    !Number.isInteger(Number(quantity)) ||
    Number(quantity) < 1
  )
    throw new AppError("Invalid cart item");
  const p = await Product.findById(productId);
  const v = p?.variants.id(variantId);
  if (!p?.active || !v) throw new AppError("Product or variant not found", 404);
  const c = await get(req.user.id);
  const item = c.items.find(
    (i) => String(i.product) === productId && String(i.variantId) === variantId,
  );
  const next = (item?.quantity || 0) + Number(quantity);
  if (next > v.stock) throw new AppError("Not enough stock available");
  if (item) item.quantity = next;
  else c.items.push({ product: productId, variantId, quantity: next });
  await c.save();
  await c.populate("items.product");
  res.json(c);
}
export async function change(req, res) {
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 0)
    throw new AppError("Invalid quantity");
  const c = await get(req.user.id);
  const item = c.items.id(req.params.itemId);
  if (!item) throw new AppError("Cart item not found", 404);
  if (quantity === 0) c.items.pull({ _id: item.id });
  else {
    const p = await Product.findById(item.product);
    const v = p?.variants.id(item.variantId);
    if (!p?.active || !v || quantity > v.stock)
      throw new AppError("Not enough stock available");
    item.quantity = quantity;
  }
  await c.save();
  await c.populate("items.product");
  res.json(c);
}
export async function remove(req, res) {
  const c = await get(req.user.id);
  if (!c.items.id(req.params.itemId))
    throw new AppError("Cart item not found", 404);
  c.items.pull({ _id: req.params.itemId });
  await c.save();
  await c.populate("items.product");
  res.json(c);
}
