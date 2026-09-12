"use client";

import { useState } from "react";
import type { ZodType } from "zod";
import { focusInvalidField, validationErrors, type FieldErrors } from "@/lib/form-errors";

export function useFormValidation() {
  const [errors, setErrors] = useState<FieldErrors>({});
  function validate<T>(schema: ZodType<T>, values: unknown, form: HTMLFormElement): T | null {
    const result = schema.safeParse(values);
    if (result.success) { setErrors({}); return result.data; }
    const next = validationErrors(result.error.issues);
    setErrors(next);
    focusInvalidField(form, next);
    return null;
  }
  function clear(name: string) {
    setErrors(current => current[name] ? { ...current, [name]: undefined } : current);
  }
  return { errors, validate, clear };
}
