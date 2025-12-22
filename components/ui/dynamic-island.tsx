"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { motion, LayoutGroup } from "framer-motion";

import { cn } from "@/lib/utils";

/**
 * A lightweight, opinionated Dynamic Island component inspired by shadcn's API.
 * All parts are highly customizable via `className` / slot components and support
 * `asChild` for using custom elements (e.g., `motion.div`).
 */

type DynamicIslandContext = {
  open: boolean;
  setOpen: (v: boolean) => void;
};

const IslandContext = React.createContext<DynamicIslandContext | null>(null);

function useIsland() {
  const ctx = React.useContext(IslandContext);
  if (!ctx)
    throw new Error(
      "DynamicIsland components must be used within a DynamicIsland"
    );
  return ctx;
}

export interface DynamicIslandProps extends React.PropsWithChildren<{}> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Custom class applied to the expanded panel (portal content) */
  panelClassName?: string;
  /** Optional portal container (defaults to document.body) */
  portalContainer?: HTMLElement | null;
}

export function DynamicIsland({
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  panelClassName,
  portalContainer = null,
}: DynamicIslandProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const open = controlledOpen ?? internalOpen;
  const setOpen = React.useCallback(
    (v: boolean) => {
      if (controlledOpen === undefined) setInternalOpen(v);
      onOpenChange?.(v);
    },
    [controlledOpen, onOpenChange]
  );

  return (
    <IslandContext.Provider value={{ open, setOpen }}>
      <LayoutGroup>{children}</LayoutGroup>
    </IslandContext.Provider>
  );
}

export interface DynamicIslandTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  className?: string;
}

/**
 * Trigger toggles the island. Set `asChild` to use custom wrapper elements (like motion.div).
 */
export const Trigger = React.forwardRef<
  HTMLButtonElement,
  DynamicIslandTriggerProps
>(function Trigger({ children, asChild = false, className, ...props }, ref) {
  const { open, setOpen } = useIsland();

  const child = React.Children.only(children) as any;

  const onClick = (e: React.MouseEvent) => {
    child?.props?.onClick?.(e);
    props.onClick?.(e as any);
    setOpen(!open);
  };

  if (asChild) {
    // Merge props into child so consumers can use motion elements etc.
    return React.cloneElement(child, {
      onClick,
      ref,
      className: cn(child.props?.className, className),
      "data-dynamic-island-trigger": true,
      layoutId: "dynamic-island-main",
      ...(props as any),
    });
  }

  return (
    <button
      ref={ref}
      type="button"
      aria-expanded={open}
      onClick={(e) => onClick(e as any)}
      className={cn("inline-flex items-center", className)}
      {...props}
    >
      {children}
    </button>
  );
});
Trigger.displayName = "DynamicIslandTrigger";

export interface DynamicIslandContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  side?: "top" | "bottom";
  align?: "start" | "center" | "end";
  className?: string;
  /** Optional portal container (defaults to document.body) */
  portalContainer?: HTMLElement | null;
}

/**
 * Content renders the expanded island panel in a portal. It handles clicks outside
 * and Escape to dismiss. Consumers can pass `className` and override styling.
 */
export const Content = React.forwardRef<
  HTMLDivElement,
  DynamicIslandContentProps
>(function Content(
  {
    children,
    className,
    side = "bottom",
    align = "center",
    portalContainer = null,
    ...props
  },
  ref
) {
  const { open, setOpen } = useIsland();
  const elRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      elRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as any).current = node;
    },
    [ref]
  );

  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);

    function onDocDown(e: MouseEvent) {
      const el = elRef.current;
      if (!el) return;
      if (!el.contains(e.target as Node)) setOpen(false);
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocDown);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocDown);
      document.removeEventListener("keydown", onEsc);
    };
  }, [setOpen]);

  // Avoid SSR/hydration mismatch by rendering only after mount
  if (!mounted) return null;

  const container = portalContainer ?? document.body;

  return createPortal(
    <div
      className={
        "fixed inset-0 z-50 flex justify-center items-start pointer-events-none"
      }
    >
      {open && (
        <motion.div
          ref={mergedRef}
          layoutId="dynamic-island-main"
          initial={{ opacity: 0, y: side === "bottom" ? 8 : -8, scale: 0.98 }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
            borderColor: "rgba(255,255,255,0.10)",
            boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
            borderRadius: 32,
          }}
          exit={{ opacity: 0, y: side === "bottom" ? 6 : -6, scale: 0.99 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className={cn(
            "pointer-events-auto mt-10 bg-black/90 backdrop-blur-xl border shadow-2xl overflow-hidden relative rounded-[32px] w-140 h-85",
            className
          )}
          {...(props as any)}
        >
          {children}
        </motion.div>
      )}
    </div>,
    container
  );
});
Content.displayName = "DynamicIslandContent";

export interface DynamicIslandCloseProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  className?: string;
}

export const Close = React.forwardRef<
  HTMLButtonElement,
  DynamicIslandCloseProps
>(function Close({ children, className, ...props }, ref) {
  const { setOpen } = useIsland();
  return (
    <button
      ref={ref}
      type="button"
      onClick={() => setOpen(false)}
      className={cn("absolute top-4 right-4", className)}
      aria-label="Close"
      {...props}
    >
      {children ?? <span className="text-xs">✕</span>}
    </button>
  );
});
Close.displayName = "DynamicIslandClose";

export function Header({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dynamic-island-header"
      className={cn("flex items-center justify-between px-4 py-2", className)}
      {...props}
    />
  );
}

export function Footer({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dynamic-island-footer"
      className={cn("px-4 py-3", className)}
      {...props}
    />
  );
}

export {
  DynamicIsland as DynamicIslandRoot,
  Trigger as DynamicIslandTrigger,
  Content as DynamicIslandContent,
  Close as DynamicIslandClose,
  Header as DynamicIslandHeader,
  Footer as DynamicIslandFooter,
};
