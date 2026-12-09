import mongoose from "mongoose";
const variant = new mongoose.Schema({
  color: String,
  size: String,
  stock: { type: Number, min: 0, required: true },
});
export default mongoose.model(
  "Product",
  new mongoose.Schema(
    {
      name: { type: String, required: true },
      description: String,
      category: String,
      price: { type: Number, min: 0 },
      image: String,
      active: { type: Boolean, default: true },
      variants: [variant],
    },
    { timestamps: true },
  ),
);
