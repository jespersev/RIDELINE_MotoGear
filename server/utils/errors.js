export class AppError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}
export const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
export function errorHandler(err, req, res, next) {
  if (err.code === 11000)
    return res.status(409).json({ message: "This email already exists" });
  if (err.name === "ValidationError")
    return res.status(400).json({
      message: Object.values(err.errors)
        .map((x) => x.message)
        .join(", "),
    });
  if (err.name === "CastError")
    return res.status(400).json({ message: "Invalid ID" });
  if (err.name === "ZodError")
    return res
      .status(400)
      .json({ message: err.issues.map((x) => x.message).join(", ") });
  if (err.name === "MongoServerError" && err.code === 112)
    return res
      .status(409)
      .json({ message: "Inventory changed. Please retry." });
  if (err.status) return res.status(err.status).json({ message: err.message });
  console.error(err);
  res.status(500).json({ message: "Server error. Please try again." });
}
