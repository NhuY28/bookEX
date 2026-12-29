import { ValidationError, CreateLoanDto } from "../types";

const BORROW_STATUSES = [
  "PENDING",
  "APPROVED",
  "BORROWING",
  "RETURNED",
  "REJECTED",
  "OVERDUE",
];

export const validateCreateLoan = (data: any): ValidationError[] => {
  const errors: ValidationError[] = [];
  const { dueDate, items } = (data || {}) as CreateLoanDto;

  if (!dueDate || isNaN(Date.parse(dueDate))) {
    errors.push({ field: "dueDate", message: "A valid due date is required." });
  } else {
    const due = new Date(dueDate);
    const now = new Date();
    if (due <= now) {
      errors.push({ field: "dueDate", message: "Due date must be in the future." });
    }
  }

  if (!items || !Array.isArray(items) || items.length === 0) {
    errors.push({ field: "items", message: "At least one book item must be requested." });
  } else {
    items.forEach((item, index) => {
      if (!item.bookId || typeof item.bookId !== "string") {
        errors.push({ field: `items[${index}].bookId`, message: "Book ID is required." });
      }
      if (item.quantity !== undefined && (typeof item.quantity !== "number" || item.quantity < 1)) {
        errors.push({ field: `items[${index}].quantity`, message: "Quantity must be at least 1." });
      }
    });
  }

  return errors;
};

export const validateUpdateLoanStatus = (data: any): ValidationError[] => {
  const errors: ValidationError[] = [];
  const { status } = data || {};

  if (!status || !BORROW_STATUSES.includes(status)) {
    errors.push({
      field: "status",
      message: `Status must be one of: ${BORROW_STATUSES.join(", ")}.`,
    });
  }

  return errors;
};
