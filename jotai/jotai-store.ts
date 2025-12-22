"use client";

import { createStore } from "jotai";

// Single store instance shared across the client to avoid multiple-instance issues
// and to ensure both <Provider> and useHydrateAtoms target the same store.
export const jotaiStore = createStore();
export default jotaiStore;
