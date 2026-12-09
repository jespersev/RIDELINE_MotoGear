import mongoose from "mongoose";
const item = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    variantId: mongoose.Schema.Types.ObjectId,
    name: String,
    image: String,
    color: String,
    size: String,
    price: Number,
    quantity: Number,
  },
  { _id: false },
);
export default mongoose.model(
  "Order",
  new mongoose.Schema(
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
      items: [item],
      subtotal: Number,
      shipping: Number,
      total: Number,
      shippingAddress: { name: String, phone: String, address: String },
      status: { type: String, default: "Pending" },
      paymentMethod: { type: String, default: "COD" },
    },
    { timestamps: true },
  ),
);
