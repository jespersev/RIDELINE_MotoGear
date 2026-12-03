
import { z } from "zod";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import { AppError } from "../utils/errors.js";
export async function checkout(req, res) {
  const shippingAddress = z
    .object({
      name: z.string().trim().min(2),
      phone: z
        .string()
        .regex(
          /^09\d{9}$/,
          "Use an 11-digit Philippine mobile number starting with 09",
        ),
      address: z.string().trim().min(10),
    })
    .parse(req.body.shippingAddress);
  const cart = await Cart.findOne({user:req.user.id});
  if (!cart?.items.length) throw new AppError("Cart is empty");
  const items = [], changes = [];
  for (const item of cart.items) {
    const p = await Product.findById(item.product);
    const v = p?.variants.id(item.variantId);
    if (!p?.active || !v || v.stock < item.quantity) throw new AppError("Insufficient stock",409);
    changes.push([p.id,v.id,item.quantity]);
    items.push({product:p.id,variantId:v.id,name:p.name,image:p.image,color:v.color,size:v.size,price:p.price,quantity:item.quantity});
  }
  const applied=[];
  let created;
  try {
    for(const [product,variantId,n] of changes){
      const result=await Product.updateOne({_id:product,active:true,variants:{$elemMatch:{_id:variantId,stock:{$gte:n}}}},{$inc:{'variants.$.stock':-n}});
      if(!result.modifiedCount) throw new AppError("Insufficient stock",409);
      applied.push([product,variantId,n]);
    }
  const subtotal=items.reduce((n,i)=>n+i.price*i.quantity,0);
  created=await Order.create({user:req.user.id,items,subtotal,shipping:150,total:subtotal+150,shippingAddress});
  } catch(error){
    for(const [product,variantId,n] of applied) await Product.updateOne({_id:product,'variants._id':variantId},{$inc:{'variants.$.stock':n}});
    throw error;
  }
  cart.items=[]; await cart.save();
  res.status(201).json(created);
}
export async function mine(req, res) {
  res.json(await Order.find({ user: req.user.id }).sort({ createdAt: -1 }));
}
export async function all(req, res) {
  res.json(
    await Order.find().populate("user", "name email").sort({ createdAt: -1 }),
  );
}
export async function status(req, res) {
  const { status } = z
    .object({
      status: z.enum([
        "Pending",
        "Confirmed",
        "Shipped",
        "Delivered",
        "Cancelled",
      ]),
    })
    .parse(req.body);
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError("Order not found", 404);
  if (order.status === "Cancelled" && status !== "Cancelled")
    throw new AppError("Cancelled orders cannot be reopened");
  if (order.status === "Delivered" && status !== "Delivered")
    throw new AppError("Delivered orders cannot be changed");
  if (status === "Cancelled" && order.status !== "Cancelled") {
    order.status = "Cancelled";
    for(const item of order.items){const p=await Product.findById(item.product);const v=p?.variants.find(x=>x.color===item.color&&x.size===item.size);if(v) await Product.updateOne({_id:p.id,"variants._id":v.id},{$inc:{"variants.$.stock":item.quantity}});}
    await order.save();
  } else {
    order.status = status;
    await order.save();
  }
  res.json(order);
}
