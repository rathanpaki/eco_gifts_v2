"use client";

import { useState } from "react";
import { DEFAULT_PRODUCT_CATEGORIES } from "@/constants/store";
import styles from "@/components/features/admin-products/product-fields.module.css";

export function Field({
  label,
  helper,
  value,
  onChange,
  inputMode,
  optional = false,
  placeholder,
}: {
  label: string;
  helper?: string;
  value: string;
  onChange: (value: string) => void;
  inputMode?: "numeric" | "decimal";
  optional?: boolean;
  placeholder?: string;
}) {
  return (
    <label className={styles.field}>
      <strong>{label}</strong>
      <input
        inputMode={inputMode}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={!optional}
        value={value}
      />
      {helper && <small>{helper}</small>}
    </label>
  );
}

export function CategoryField({
  categories,
  label,
  onChange,
  value,
}: {
  categories: string[];
  label: string;
  onChange: (value: string) => void;
  value: string;
}) {
  // Stored categories (and the current value) win over defaults, and spellings
  // that differ only in case or punctuation ("Plastic Free" / "Plastic-free")
  // appear once.
  const byKey = new Map<string, string>();
  for (const option of [value, ...categories, ...DEFAULT_PRODUCT_CATEGORIES]) {
    const key = option.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (option && !byKey.has(key)) byKey.set(key, option);
  }
  const options = [...byKey.values()].sort();
  const [isCustom, setIsCustom] = useState(false);

  return (
    <div className={styles.field}>
      <label htmlFor="product-category-select">
        <strong>{label}</strong>
      </label>
      {isCustom ? (
        <div className={styles.customFieldWrap}>
          <input
            autoComplete="off"
            autoFocus
            id="product-category-input"
            onChange={(event) => onChange(event.target.value)}
            placeholder="Type new category name"
            required
            value={value}
          />
          <button
            className={styles.textButton}
            onClick={() => {
              setIsCustom(false);
              if (!options.includes(value)) {
                onChange(options[0] ?? "");
              }
            }}
            type="button"
          >
            ← Choose from dropdown list
          </button>
        </div>
      ) : (
        <select
          className={styles.select}
          id="product-category-select"
          onChange={(event) => {
            if (event.target.value === "__new__") {
              setIsCustom(true);
              onChange("");
            } else {
              onChange(event.target.value);
            }
          }}
          required
          value={value}
        >
          <option disabled value="">
            Select a category...
          </option>
          {options.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
          <option value="__new__">+ Add new category...</option>
        </select>
      )}
      <small>
        {isCustom
          ? "Type a new category name or return to the dropdown."
          : "Choose a category from the dropdown menu."}
      </small>
    </div>
  );
}

export function TextArea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className={styles.field}>
      <strong>{label}</strong>
      <textarea
        onChange={(event) => onChange(event.target.value)}
        required
        rows={4}
        value={value}
      />
    </label>
  );
}

export function Check({
  checked,
  label,
  description,
  onChange,
}: {
  checked: boolean;
  label: string;
  description?: string;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className={styles.check}>
      <input
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
      <span>
        <strong>{label}</strong>
        {description && <small>{description}</small>}
      </span>
    </label>
  );
}
