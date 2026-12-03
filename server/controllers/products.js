import Product from "../models/Product.js";
import { z } from "zod";
import { AppError } from "../utils/errors.js";
const variant = z.object({
  color: z.string().min(1),
  size: z.string().min(1),
  stock: z.coerce.number().int().min(0),
});
const schema = z.object({
  name: z.string().trim().min(2),
  description: z.string().default(""),
  category: z.enum(["Helmets", "Jackets", "Gloves", "Accessories"]),
  price: z.coerce.number().nonnegative(),
  image: z.string().default(""),
  active: z.boolean().default(true),
  variants: z.array(variant).min(1),
});
export async function list(req, res) {
  const query = {};
  query.active = true;
  if (req.query.category && req.query.category !== "All")
    query.category = req.query.category;
  if (req.query.search)
    query.name = {
      $regex: String(req.query.search)
        .slice(0, 100)
        .replace(/[^a-zA-Z0-9 ]/g, ""),
      $options: "i",
    };
  res.json(await Product.find(query).sort({ createdAt: -1 }));
}
export async function one(req, res) {
  const p = await Product.findById(req.params.id);
  if (!p || !p.active) throw new AppError("Product not found", 404);
  res.json(p);
}
export async function create(req, res) {
  res.status(201).json(await Product.create(schema.parse(req.body)));
}
export async function update(req, res) {
  const p = await Product.findById(req.params.id);
  if (!p) throw new AppError("Product not found", 404);
  const v = schema.parse(req.body);
  Object.assign(p, v);
  await p.save();
  res.json(p);
}
export async function remove(req, res) {
  const p = await Product.findByIdAndDelete(req.params.id);
  if (!p) throw new AppError("Product not found", 404);
  res.json({ message: "Product deleted" });
}

export async function adminList(req, res) {
  res.json(await Product.find().sort({ createdAt: -1 }));
}

export async function adjustStock(req, res) {
  const v = z
    .object({
      variantId: z.string(),
      delta: z
        .number()
        .int()
        .min(-100000)
        .max(100000)
        .refine((n) => n !== 0),
    })
    .parse(req.body);
  const p = await Product.findById(req.params.id);
  if (!p) throw new AppError("Product not found", 404);
  const variant = p.variants.id(v.variantId);
  if (!variant) throw new AppError("Variant not found", 404);
  const updated = await Product.findOneAndUpdate(
    {
      _id: p.id,
      variants: {
        $elemMatch: {
          _id: variant._id,
          stock: { $gte: Math.max(0, -v.delta) },
        },
      },
    },
    { $inc: { "variants.$.stock": v.delta } },
    { new: true },
  );
  if (!updated) throw new AppError("Insufficient stock", 409);
  res.json(updated);
}
