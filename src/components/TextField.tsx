import { useId } from "react";

type TextFieldProps = {
  label: string;
  value: string;
  type?: string;
  placeholder?: string;
  name?: string;
  autoComplete?: string;
  error?: string;
  required?: boolean;
  onChange: (value: string) => void;
};

export default function TextField({
  label,
  value,
  type = "text",
  placeholder,
  name,
  autoComplete,
  error,
  required,
  onChange,
}: TextFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        name={name}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-required={required || undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <span className="field-error" id={errorId}>
          {error}
        </span>
      )}
    </div>
  );
}
