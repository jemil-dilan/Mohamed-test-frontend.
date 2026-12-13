import type { CSSProperties } from "react";

import { hueFromName, initials } from "@/lib/format";

export function ProductMonogram({
  name,
  size = "md",
}: {
  name: string;
  size?: "sm" | "md" | "lg";
}) {
  const style = { "--hue": hueFromName(name) } as CSSProperties;

  return (
    <div className={`monogram monogram-${size}`} style={style} aria-hidden="true">
      <span>{initials(name)}</span>
    </div>
  );
}
