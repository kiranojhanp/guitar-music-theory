"use client";

import * as React from "react";
import * as RadixPortal from "@radix-ui/react-portal";

// Reusable Portal wrapper that tags portals so the Dynamic Island can recognize
// them as related content and avoid closing when interacting with them.
export function Portal(props: React.ComponentProps<typeof RadixPortal.Portal>) {
  return <RadixPortal.Portal data-dynamic-island-portal {...props} />;
}

export default Portal;
