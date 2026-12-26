import { COUNTRIES, countryOf, phoneLength, readPhone, type PhoneValue } from "../../data/phone";
import styles from "./PhoneInput.module.css";

interface PhoneInputProps {
  /** id of the number input, for the <label>. */
  id: string;
  value: PhoneValue;
  onChange: (value: PhoneValue) => void;
}

/** Country code dropdown + phone number (digits only). */
export function PhoneInput({ id, value, onChange }: PhoneInputProps) {
  const { min, max } = phoneLength(value.iso);
  return (
    <div className={styles.field}>
      <span className={styles.country}>
        <span aria-hidden>+{countryOf(value.iso).code}</span>
        <span className={styles.arrow} aria-hidden>
          ▼
        </span>
        <select
          aria-label="Country code"
          value={value.iso}
          onChange={(e) => onChange({ ...value, iso: e.target.value })}
          autoComplete="off"
        >
          {COUNTRIES.map((c) => (
            <option key={c.iso} value={c.iso}>
              {c.name} (+{c.code})
            </option>
          ))}
        </select>
      </span>
      <input
        id={id}
        className={styles.number}
        type="tel"
        inputMode="numeric"
        value={value.number}
        onChange={(e) => onChange(readPhone(e.target.value, value))}
        placeholder={value.iso === "IN" ? "9876543210" : ""}
        pattern={`[0-9]{${min},${max}}`}
        title={min === max ? `${min} digits, without the country code` : `${min} to ${max} digits, without the country code`}
        autoComplete="tel"
        required
      />
    </div>
  );
}
