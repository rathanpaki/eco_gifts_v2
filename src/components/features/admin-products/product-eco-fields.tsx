import { Check, Field } from "./product-field-controls";
import type { Props } from "./product-editor-fields";
import styles from "./product-fields.module.css";

export function EcoFields({ values, onChange }: Props) {
  return <div className={styles.fields}>
    <h2>Eco evidence</h2>
    <Field inputMode="numeric" label="Eco score (0–100)" value={values.ecoScore} onChange={v => onChange("ecoScore", v)} />
    <Check checked={values.plasticFree} label="Plastic-free"
      description="Only enable when the product and its packaging contain no plastic. Used by the shop filter."
      onChange={v => onChange("plasticFree", v)} />
    <Check checked={values.materialsVerified} label="Materials verified" onChange={v => onChange("materialsVerified", v)} />
    <Check checked={values.packagingVerified} label="Packaging verified" onChange={v => onChange("packagingVerified", v)} />
    <Check checked={values.contributionVerified} label="Contribution verified" onChange={v => onChange("contributionVerified", v)} />
  </div>;
}
