import { ValidationError, CreateBookDto, UpdateBookDto } from "../types";

export const validateCreateBook = (data: any): ValidationError[] => {
  const errors: ValidationError[] = [];
  const { title, isbn, totalCopies, publishYear } = (data || {}) as CreateBookDto;

  if (!title || typeof title !== "string" || !title.trim()) {
    errors.push({ field: "title", message: "Book title is required." });
  } else if (title.trim().length > 255) {
    errors.push({ field: "title", message: "Title must not exceed 255 characters." });
  }

  if (!isbn || typeof isbn !== "string" || !isbn.trim()) {
    errors.push({ field: "isbn", message: "ISBN is required." });
  } else if (isbn.trim().length > 20) {
    errors.push({ field: "isbn", message: "ISBN must not exceed 20 characters." });
  }

  if (totalCopies === undefined || totalCopies === null) {
    errors.push({ field: "totalCopies", message: "Total copies is required." });
  } else if (typeof totalCopies !== "number" || totalCopies < 1 || !Number.isInteger(totalCopies)) {
    errors.push({ field: "totalCopies", message: "Total copies must be a positive integer." });
  }

  if (publishYear !== undefined && publishYear !== null && publishYear !== ("" as any)) {
    const year = Number(publishYear);
    const currentYear = new Date().getFullYear();
    if (isNaN(year) || year < 1000 || year > currentYear + 1) {
      errors.push({ field: "publishYear", message: `Publish year must be between 1000 and ${currentYear + 1}.` });
    }
  }

  return errors;
};

export const validateUpdateBook = (data: any): ValidationError[] => {
  const errors: ValidationError[] = [];
  const { title, isbn, totalCopies, availableCopies, publishYear } = (data || {}) as UpdateBookDto;

  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim()) {
      errors.push({ field: "title", message: "Book title cannot be empty." });
    } else if (title.trim().length > 255) {
      errors.push({ field: "title", message: "Title must not exceed 255 characters." });
    }
  }

  if (isbn !== undefined) {
    if (typeof isbn !== "string" || !isbn.trim()) {
      errors.push({ field: "isbn", message: "ISBN cannot be empty." });
    } else if (isbn.trim().length > 20) {
      errors.push({ field: "isbn", message: "ISBN must not exceed 20 characters." });
    }
  }

  if (totalCopies !== undefined) {
    if (typeof totalCopies !== "number" || totalCopies < 0 || !Number.isInteger(totalCopies)) {
      errors.push({ field: "totalCopies", message: "Total copies must be a non-negative integer." });
    }
  }

  if (availableCopies !== undefined) {
    if (typeof availableCopies !== "number" || availableCopies < 0 || !Number.isInteger(availableCopies)) {
      errors.push({ field: "availableCopies", message: "Available copies must be a non-negative integer." });
    }
  }

  if (publishYear !== undefined && publishYear !== null && publishYear !== ("" as any)) {
    const year = Number(publishYear);
    const currentYear = new Date().getFullYear();
    if (isNaN(year) || year < 1000 || year > currentYear + 1) {
      errors.push({ field: "publishYear", message: `Publish year must be between 1000 and ${currentYear + 1}.` });
    }
  }

  return errors;
};
