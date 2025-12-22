"use client";

import type { FC } from "react";
import { MiniMapList } from "@/features/fretboard/components/list";

export const FooterMiniMap: FC = () => {
  return (
    <div className="w-full flex items-center justify-center">
      <div className="w-full flex justify-center">
        <MiniMapList />
      </div>
    </div>
  );
};

export default FooterMiniMap;
