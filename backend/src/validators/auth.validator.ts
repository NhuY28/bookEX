import { ValidationError } from "../types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+]{9,15}$/;

export const validateRegister = (data: any): ValidationError[] => {
  const errors: ValidationError[] = [];
  const { email, password, fullName, phone, address } = data || {};

  if (!email || typeof email !== "string" || !email.trim()) {
    errors.push({ field: "email", message: "Email is required." });
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.push({ field: "email", message: "Invalid email format." });
  } else if (email.trim().length > 100) {
    errors.push({ field: "email", message: "Email must not exceed 100 characters." });
  }

  if (!password || typeof password !== "string") {
    errors.push({ field: "password", message: "Password is required." });
  } else if (password.length < 6) {
    errors.push({ field: "password", message: "Password must be at least 6 characters long." });
  } else if (password.length > 100) {
    errors.push({ field: "password", message: "Password must not exceed 100 characters." });
  }

  if (!fullName || typeof fullName !== "string" || !fullName.trim()) {
    errors.push({ field: "fullName", message: "Full name is required." });
  } else if (fullName.trim().length > 100) {
    errors.push({ field: "fullName", message: "Full name must not exceed 100 characters." });
  }

  if (phone !== undefined && phone !== null && phone !== "") {
    if (typeof phone !== "string" || !PHONE_REGEX.test(phone.trim())) {
      errors.push({ field: "phone", message: "Invalid phone number (must be 9 to 15 digits)." });
    }
  }

  if (address !== undefined && address !== null && address !== "") {
    if (typeof address !== "string" || address.trim().length > 255) {
      errors.push({ field: "address", message: "Address must not exceed 255 characters." });
    }
  }

  return errors;
};

export const validateLogin = (data: any): ValidationError[] => {
  const errors: ValidationError[] = [];
  const { email, password } = data || {};

  if (!email || typeof email !== "string" || !email.trim()) {
    errors.push({ field: "email", message: "Email is required." });
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.push({ field: "email", message: "Invalid email format." });
  }

  if (!password || typeof password !== "string" || !password.trim()) {
    errors.push({ field: "password", message: "Password is required." });
  }

  return errors;
};

export const validateChangePassword = (data: any): ValidationError[] => {
  const errors: ValidationError[] = [];
  const { currentPassword, newPassword, confirmPassword } = data || {};

  if (!currentPassword || typeof currentPassword !== "string") {
    errors.push({ field: "currentPassword", message: "Current password is required." });
  }

  if (!newPassword || typeof newPassword !== "string") {
    errors.push({ field: "newPassword", message: "New password is required." });
  } else if (newPassword.length < 6) {
    errors.push({ field: "newPassword", message: "New password must be at least 6 characters long." });
  } else if (newPassword.length > 100) {
    errors.push({ field: "newPassword", message: "New password must not exceed 100 characters." });
  }

  if (confirmPassword !== undefined) {
    if (newPassword !== confirmPassword) {
      errors.push({ field: "confirmPassword", message: "Password confirmation does not match." });
    }
  }

  if (currentPassword && newPassword && currentPassword === newPassword) {
    errors.push({ field: "newPassword", message: "New password cannot be the same as the current password." });
  }

  return errors;
};

export const validateUpdateProfile = (data: any): ValidationError[] => {
  const errors: ValidationError[] = [];
  const { fullName, phone, address } = data || {};

  if (fullName !== undefined) {
    if (typeof fullName !== "string" || !fullName.trim()) {
      errors.push({ field: "fullName", message: "Full name is required." });
    } else if (fullName.trim().length > 100) {
      errors.push({ field: "fullName", message: "Full name must not exceed 100 characters." });
    }
  }

  if (phone !== undefined && phone !== null && phone !== "") {
    if (typeof phone !== "string" || !PHONE_REGEX.test(phone.trim())) {
      errors.push({ field: "phone", message: "Invalid phone number (must be 9 to 15 digits)." });
    }
  }

  if (address !== undefined && address !== null && address !== "") {
    if (typeof address !== "string" || address.trim().length > 255) {
      errors.push({ field: "address", message: "Address must not exceed 255 characters." });
    }
  }

  return errors;
};
