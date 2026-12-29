import { Request, Response, NextFunction } from "express";

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "An internal server error occurred.";
  let errors = err.errors || null;

  if (statusCode >= 500) {
    console.error("Server Internal Error:", err);
  }

  if (err.code === "P2002") {
    statusCode = 409;
    const target = err.meta?.target
      ? (err.meta.target as string[]).join(", ")
      : "Field";
    message = `${target} already exists.`;
  }

  if (err.code === "P2025") {
    statusCode = 404;
    message = "Requested record not found.";
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
    ...(process.env.NODE_ENV === "development" ? { stack: err.stack } : {}),
  });
};

export default errorHandler;
