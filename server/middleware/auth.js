import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { AppError } from "../utils/errors.js";
export async function auth(req, res, next) {
  try {
    const token = req.headers.authorization?.replace(/^Bearer /, "");
    if (!token) throw new AppError("Please log in", 401);
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(payload.id);
    if (!req.user) throw new AppError("Account not found", 401);
    next();
  } catch (e) {
    next(e.status ? e : new AppError("Invalid or expired session", 401));
  }
}
export function admin(req, res, next) {
  if (req.user?.role !== "admin")
    return next(new AppError("Admin access required", 403));
  next();
}
