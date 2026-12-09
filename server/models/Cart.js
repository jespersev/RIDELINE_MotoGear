import mongoose from "mongoose";
const item = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  variantId: { type: mongoose.Schema.Types.ObjectId, required: true },
  quantity: { type: Number, min: 1, required: true },
});
export default mongoose.model(
  "Cart",
  new mongoose.Schema(
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        unique: true,
        required: true,
      },
      items: [item],
    },
    { timestamps: true },
  ),
);
