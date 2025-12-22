"use client";

// Lightweight shim: re-export all named exports from the consolidated implementation
export * from "./custom-dynamic-island";

// Also export the default to preserve any default-imports that might exist
export { default } from "./custom-dynamic-island";
