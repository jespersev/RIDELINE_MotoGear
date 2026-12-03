import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import User from "../models/User.js";
import { AppError } from "../utils/errors.js";
const token = (u) =>
  jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  phone: u.phone,
  address: u.address,
});
export async function register(req, res) {
  const v = z
    .object({
      name: z.string().trim().min(2),
      email: z.string().email().toLowerCase(),
      password: z.string().min(8),
      phone: z
        .string()
        .regex(
          /^09\d{9}$/,
          "Use an 11-digit Philippine mobile number starting with 09",
        ),
    })
    .parse(req.body);
  const user = await User.create({
    ...v,
    password: await bcrypt.hash(v.password, 12),
  });
  res.status(201).json({ token: token(user), user: publicUser(user) });
}
export async function login(req, res) {
  const v = z
    .object({ email: z.string().email(), password: z.string().min(1) })
    .parse(req.body);
  const user = await User.findOne({ email: v.email.toLowerCase() }).select(
    "+password",
  );
  if (!user || !(await bcrypt.compare(v.password, user.password)))
    throw new AppError("Incorrect email or password", 401);
  res.json({ token: token(user), user: publicUser(user) });
}
export async function me(req, res) {
  res.json({ user: publicUser(req.user) });
}
export async function profile(req, res) {
  const v = z
    .object({
      name: z.string().trim().min(2),
      phone: z
        .string()
        .regex(
          /^09\d{9}$/,
          "Use an 11-digit Philippine mobile number starting with 09",
        )
        .or(z.literal("")),
      address: z.string().max(500),
    })
    .parse(req.body);
  Object.assign(req.user, v);
  await req.user.save();
  res.json({ user: publicUser(req.user) });
}

export async function adminLogin(req, res) {
  const v = z
    .object({ email: z.string().email(), password: z.string().min(1) })
    .parse(req.body);
  const user = await User.findOne({
    email: v.email.toLowerCase(),
    role: "admin",
  }).select("+password");
  if (!user || !(await bcrypt.compare(v.password, user.password)))
    throw new AppError("Invalid administrator credentials", 401);
  res.json({ token: token(user), user: publicUser(user) });
}
