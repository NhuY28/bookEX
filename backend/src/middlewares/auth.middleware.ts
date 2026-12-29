import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";
import userRepository from "../repositories/user.repository";
import { USER_STATUS } from "../utils/constants";

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Authentication required. Please provide a valid Bearer token.",
      });
      return;
    }

    const token = authHeader.split(" ")[1];
    let decoded;

    try {
      decoded = verifyToken(token);
    } catch (err: any) {
      if (err.name === "TokenExpiredError") {
        res.status(401).json({
          success: false,
          message: "Session expired. Please log in again.",
        });
        return;
      }
      res.status(401).json({
        success: false,
        message: "Invalid token.",
      });
      return;
    }

    const user = await userRepository.findById(decoded.id);
    if (!user) {
      res.status(401).json({
        success: false,
        message: "User account does not exist.",
      });
      return;
    }

    if (user.status === USER_STATUS.LOCKED) {
      res.status(403).json({
        success: false,
        message: "Your account has been locked. Please contact the administrator.",
      });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

export default authenticate;
