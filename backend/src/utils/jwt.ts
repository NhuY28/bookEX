import jwt, { SignOptions } from "jsonwebtoken";
import { TokenPayload } from "../types";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret_library_jwt_key_default";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

export const generateToken = (
  payload: TokenPayload,
  options: SignOptions = {}
): string => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: (JWT_EXPIRES_IN as any),
    ...options,
  });
};

export const verifyToken = (token: string): TokenPayload => {
  return jwt.verify(token, JWT_SECRET) as TokenPayload;
};
