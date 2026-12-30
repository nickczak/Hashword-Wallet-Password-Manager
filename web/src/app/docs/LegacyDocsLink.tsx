"use client";

import { useEffect } from "react";

export default function LegacyDocsLink({ section }: { section: string }) {
  const href = `/docs/#${section}`;
  useEffect(() => {
    window.location.replace(
      window.location.hash ? "/docs/" + window.location.hash : href,
    );
  }, [href]);
  return <a href={href}>Open documentation</a>;
}
