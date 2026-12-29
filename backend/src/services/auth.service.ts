import userRepository from "../repositories/user.repository";
import { Role } from "@prisma/client";
import { hashPassword, comparePassword } from "../utils/password";
import { generateToken } from "../utils/jwt";
import { USER_STATUS, ACTIVITY_ACTIONS } from "../utils/constants";
import {
  RegisterDto,
  LoginDto,
  UpdateProfileDto,
  AuthResponse,
  SafeUser,
} from "../types";

export class AuthService {
  async register(registerData: RegisterDto): Promise<AuthResponse> {
    const { fullName, email, password, phone, address } = registerData;
    const normalizedEmail = email.trim().toLowerCase();
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

    const existingUser = await userRepository.findByEmail(normalizedEmail);
    if (existingUser) {
      const error: any = new Error("This email is already in use.");
      error.statusCode = 409;
      throw error;
    }

    const hashedPassword = await hashPassword(password);

    const newUser = await userRepository.create({
      fullName,
      email: normalizedEmail,
      passwordHash: hashedPassword,
      phone,
      address,
      role: adminEmail && normalizedEmail === adminEmail ? Role.ADMIN : Role.USER,
      status: USER_STATUS.ACTIVE,
    });

    await userRepository.logActivity({
      userId: newUser.id,
      action: ACTIVITY_ACTIONS.AUTH_REGISTER,
      targetTable: "users",
      targetId: newUser.id,
    });

    const token = generateToken({
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
      status: newUser.status,
    });

    return {
      user: newUser,
      token,
    };
  }

  async login({ email, password }: LoginDto): Promise<AuthResponse> {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      const error: any = new Error("Invalid email or password.");
      error.statusCode = 401;
      throw error;
    }

    if (user.status === USER_STATUS.LOCKED) {
      const error: any = new Error(
        "Your account has been locked. Please contact the administrator."
      );
      error.statusCode = 403;
      throw error;
    }

    const isPasswordValid = await comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
      const error: any = new Error("Invalid email or password.");
      error.statusCode = 401;
      throw error;
    }

    await userRepository.logActivity({
      userId: user.id,
      action: ACTIVITY_ACTIONS.AUTH_LOGIN,
      targetTable: "users",
      targetId: user.id,
    });

    const { passwordHash, ...sanitizedUser } = user;

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    });

    return {
      user: sanitizedUser as SafeUser,
      token,
    };
  }

  async getProfile(userId: string): Promise<SafeUser> {
    const user = await userRepository.findById(userId);
    if (!user) {
      const error: any = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    if (user.status === USER_STATUS.LOCKED) {
      const error: any = new Error("Account is locked.");
      error.statusCode = 403;
      throw error;
    }

    return user;
  }

  async updateProfile(
    userId: string,
    updateData: UpdateProfileDto
  ): Promise<SafeUser> {
    const user = await userRepository.findById(userId);
    if (!user) {
      const error: any = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    const { fullName, phone, address } = updateData;
    const dataToUpdate: any = {};

    if (fullName !== undefined) dataToUpdate.fullName = fullName.trim();
    if (phone !== undefined) dataToUpdate.phone = phone ? phone.trim() : null;
    if (address !== undefined) dataToUpdate.address = address ? address.trim() : null;

    const updatedUser = await userRepository.update(userId, dataToUpdate);

    await userRepository.logActivity({
      userId,
      action: ACTIVITY_ACTIONS.AUTH_UPDATE_PROFILE,
      targetTable: "users",
      targetId: userId,
    });

    return updatedUser;
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<boolean> {
    const user = await userRepository.findById(userId, true);
    if (!user) {
      const error: any = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    const isCurrentPasswordValid = await comparePassword(
      currentPassword,
      user.passwordHash
    );
    if (!isCurrentPasswordValid) {
      const error: any = new Error("Current password is incorrect.");
      error.statusCode = 400;
      throw error;
    }

    const newPasswordHash = await hashPassword(newPassword);

    await userRepository.updatePassword(userId, newPasswordHash);

    await userRepository.logActivity({
      userId,
      action: ACTIVITY_ACTIONS.AUTH_CHANGE_PASSWORD,
      targetTable: "users",
      targetId: userId,
    });

    return true;
  }

  async logout(userId?: string | null): Promise<boolean> {
    if (userId) {
      await userRepository.logActivity({
        userId,
        action: ACTIVITY_ACTIONS.AUTH_LOGOUT,
        targetTable: "users",
        targetId: userId,
      });
    }
    return true;
  }
}

export default new AuthService();
