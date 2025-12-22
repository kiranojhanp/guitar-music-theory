"use client";

import type { FC, ReactNode } from "react";
import { Provider } from "jotai";
import { jotaiStore } from "./jotai-store";

const JotaiProvider: FC<{ children: ReactNode }> = ({ children }) => {
  return <Provider store={jotaiStore}>{children}</Provider>;
};

export default JotaiProvider;
