import { Request, Response, NextFunction } from "express";
import { ValidationError } from "../types";

export const validate = (validatorFn: (data: any) => ValidationError[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const errors = validatorFn(req.body);
    if (errors && errors.length > 0) {
      res.status(400).json({
        success: false,
        message: errors[0].message,
        errors,
      });
      return;
    }
    next();
  };
};

export default validate;
