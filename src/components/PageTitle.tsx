import { useEffect } from "react";

export default function PageTitle({ title }: { title: string }) {
  useEffect(() => {
    document.title = `${title} | Kultúra`;
  }, [title]);
  return null;
}
