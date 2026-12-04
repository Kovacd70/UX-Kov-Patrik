import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "primary" | "secondary" | "ghost";
  full?: boolean;
};

export default function Button({
  tone = "primary",
  full = false,
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      className={`button button--${tone} ${full ? "button--full" : ""} ${className}`}
      {...props}
    />
  );
}
