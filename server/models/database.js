import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { readFileSync } from "node:fs";
import User from "./User.js";
import Product from "./Product.js";
import Cart from "./Cart.js";
import Order from "./Order.js";
export async function initialize() {
  await mongoose.connect(
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/rideline_motogear",
    { serverSelectionTimeoutMS: 5000 },
  );
  await Promise.all([User, Product, Cart, Order].map((m) => m.init()));
  for (const u of [
    {
      name: "RIDELINE Admin",
      email: "admin@rideline.local",
      password: "Admin12345",
      role: "admin",
    },
    {
      name: "RIDELINE Customer",
      email: "customer@example.com",
      password: "Customer123",
      phone: "09123456789",
    },
  ]) {
    if (!(await User.exists({ email: u.email })))
      await User.create({ ...u, password: await bcrypt.hash(u.password, 12) });
  }
  const marker = mongoose.connection.collection("app_metadata");
  if (!(await marker.findOne({ _id: "catalog-v1" }))) {
    if (!(await Product.exists({})))
      await Product.insertMany(
        JSON.parse(
          readFileSync(
            new URL("../data/catalog.json", import.meta.url),
            "utf8",
          ),
        ),
      );
    await marker.updateOne(
      { _id: "catalog-v1" },
      { $setOnInsert: { initializedAt: new Date() } },
      { upsert: true },
    );
  }
  if (!(await marker.findOne({ _id: "catalog-v2" }))) {
    const catalog = JSON.parse(
      readFileSync(new URL("../data/catalog.json", import.meta.url), "utf8"),
    );
    for (const item of catalog.slice(4))
      await Product.updateOne(
        { name: item.name },
        { $setOnInsert: item },
        { upsert: true },
      );
    await marker.updateOne(
      { _id: "catalog-v2" },
      { $setOnInsert: { initializedAt: new Date() } },
      { upsert: true },
    );
  }
  if (!(await marker.findOne({ _id: "catalog-images-v5" }))) {
    const catalog = JSON.parse(
      readFileSync(new URL("../data/catalog.json", import.meta.url), "utf8"),
    );
    const previous = {
      1: "https://www.fc-moto.de/WebRoot/FCMotoDB/Shops/10207048/65E0/8741/E06E/2690/233B/AC1E/140E/29B6/3300524-1030-fr_t-gp-plus-r-v4-jacket_ml.jpg",
      4: "",
      5: "",
      6: "",
      7: "",
    };
    for (const [index, oldImage] of Object.entries(previous)) {
      const item = catalog[Number(index)];
      await Product.updateOne(
        {
          name: item.name,
          $or: [
            { image: oldImage },
            { image: "" },
            { image: { $exists: false } },
          ],
        },
        { $set: { image: item.image } },
      );
    }
    await marker.updateOne(
      { _id: "catalog-images-v5" },
      { $setOnInsert: { initializedAt: new Date() } },
      { upsert: true },
    );
  }
  const imageFixes = [
    {
      name: "LS2 Dart II Gloves",
      old: "https://www.ls2helmets.com.au/cdn/shop/files/LS2A70011F0112SM.jpg?v=1764207406&width=1080",
      image:
        "https://cdn-iutgbvdd.sportsbikeshop.co.uk/image/upload/product-legacy/ls2_gloves_dart-ii_black.jpg",
    },
    {
      name: "Alpinestars Nucleon KR-2i Back Protector",
      old: "https://static.ticimax.cloud/56909/Uploads/UrunResimleri/buyuk/alpinestars-nucleon-kr-2i-back-protect-ea33a4.png",
      image:
        "https://www.ingearmoto.com/cdn/shop/files/alpinestars-nucleon-kr-2i-back-protector-insertalpinestars-4091561.jpg?v=1764887109&width=1445",
    },
  ];
  for (const item of imageFixes)
    await Product.updateOne(
      {
        name: item.name,
        $or: [
          { image: item.old },
          { image: "" },
          { image: { $exists: false } },
        ],
      },
      { $set: { image: item.image } },
    );
  console.log("MongoDB connected: " + mongoose.connection.name);
}
