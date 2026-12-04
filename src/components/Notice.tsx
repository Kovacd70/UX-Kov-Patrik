import type { ReactNode } from "react";

export default function Notice({
  children,
  tone = "success",
}: {
  children: ReactNode;
  tone?: "success" | "warning" | "error";
}) {
  return (
    <div
      className={`notice notice--${tone}`}
      role={tone === "warning" || tone === "error" ? "alert" : "status"}
      aria-live={tone === "warning" || tone === "error" ? "assertive" : "polite"}
    >
      {children}
    </div>
  );
}
