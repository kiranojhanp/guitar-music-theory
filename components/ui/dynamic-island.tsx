"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { motion, LayoutGroup, AnimatePresence } from "framer-motion";

import { cn } from "@/lib/utils";

/**
 * Enhanced Dynamic Island: adds size presets, scheduled animations, and responsive
 * animated sizing while keeping the original, simple shadcn-like API.
 */

const stiffness = 400;
const damping = 30;
const MIN_WIDTH = 691;
const MAX_HEIGHT_MOBILE_ULTRA = 400;
const MAX_HEIGHT_MOBILE_MASSIVE = 700;

export type SizePresets =
  | "reset"
  | "empty"
  | "default"
  | "compact"
  | "compactLong"
  | "large"
  | "long"
  | "minimalLeading"
  | "minimalTrailing"
  | "compactMedium"
  | "medium"
  | "tall"
  | "ultra"
  | "massive"
  | "panel";

const SIZE_PRESETS = {
  RESET: "reset",
  EMPTY: "empty",
  DEFAULT: "default",
  COMPACT: "compact",
  COMPACT_LONG: "compactLong",
  COMPACT_MEDIUM: "compactMedium",
  LARGE: "large",
  LONG: "long",
  MINIMAL_LEADING: "minimalLeading",
  MINIMAL_TRAILING: "minimalTrailing",
  MEDIUM: "medium",
  TALL: "tall",
  ULTRA: "ultra",
  MASSIVE: "massive",
  PANEL: "panel",
} as const;

type Preset = {
  width: number;
  height?: number;
  aspectRatio: number;
  borderRadius: number;
};

const DynamicIslandSizePresets: Record<SizePresets, Preset> = {
  [SIZE_PRESETS.RESET]: { width: 150, aspectRatio: 1, borderRadius: 20 },
  [SIZE_PRESETS.EMPTY]: { width: 0, aspectRatio: 0, borderRadius: 0 },
  [SIZE_PRESETS.DEFAULT]: {
    width: 150,
    aspectRatio: 44 / 150,
    borderRadius: 46,
  },
  [SIZE_PRESETS.MINIMAL_LEADING]: {
    width: 52.33,
    aspectRatio: 44 / 52.33,
    borderRadius: 22,
  },
  [SIZE_PRESETS.MINIMAL_TRAILING]: {
    width: 52.33,
    aspectRatio: 44 / 52.33,
    borderRadius: 22,
  },
  [SIZE_PRESETS.COMPACT]: {
    width: 235,
    aspectRatio: 44 / 235,
    borderRadius: 46,
  },
  [SIZE_PRESETS.COMPACT_LONG]: {
    width: 300,
    aspectRatio: 44 / 235,
    borderRadius: 46,
  },
  [SIZE_PRESETS.COMPACT_MEDIUM]: {
    width: 351,
    aspectRatio: 64 / 371,
    borderRadius: 44,
  },
  [SIZE_PRESETS.LONG]: { width: 371, aspectRatio: 84 / 371, borderRadius: 42 },
  [SIZE_PRESETS.MEDIUM]: {
    width: 371,
    aspectRatio: 210 / 371,
    borderRadius: 22,
  },
  [SIZE_PRESETS.LARGE]: { width: 371, aspectRatio: 84 / 371, borderRadius: 42 },
  [SIZE_PRESETS.TALL]: { width: 371, aspectRatio: 210 / 371, borderRadius: 42 },
  [SIZE_PRESETS.ULTRA]: {
    width: 630,
    aspectRatio: 630 / 800,
    borderRadius: 42,
  },
  [SIZE_PRESETS.MASSIVE]: {
    width: 891,
    height: 1900,
    aspectRatio: 891 / 891,
    borderRadius: 42,
  },
  // Additional FEWA panel preset for app content that needs more room
  // NOTE: we provide an explicit height so the panel can be taller than the aspect ratio
  [SIZE_PRESETS.PANEL]: {
    width: 560,
    height: 380,
    aspectRatio: 160 / 540,
    borderRadius: 32,
  },
};

type BlobStateType = {
  size: SizePresets;
  previousSize?: SizePresets | undefined;
  animationQueue: Array<{ size: SizePresets; delay: number }>;
  isAnimating: boolean;
};

type BlobAction =
  | { type: "SET_SIZE"; newSize: SizePresets }
  | { type: "INITIALIZE"; firstState: SizePresets }
  | {
      type: "SCHEDULE_ANIMATION";
      animationSteps: Array<{ size: SizePresets; delay: number }>;
    }
  | { type: "ANIMATION_END" };

type DynamicIslandContext = {
  open: boolean;
  setOpen: (v: boolean) => void;
  setSize: (size: SizePresets) => void;
  scheduleAnimation: (
    steps: Array<{ size: SizePresets; delay: number }>
  ) => void;
  presets: Record<SizePresets, Preset>;
  state: BlobStateType;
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

const blobReducer = (
  state: BlobStateType,
  action: BlobAction
): BlobStateType => {
  switch (action.type) {
    case "SET_SIZE":
      return {
        ...state,
        size: action.newSize,
        previousSize: state.size,
        isAnimating: false,
      };
    case "SCHEDULE_ANIMATION":
      // If an animation is already running, ignore new requests to avoid overlap/repeat
      if (state.isAnimating) return state;
      return {
        ...state,
        animationQueue: action.animationSteps,
        isAnimating: action.animationSteps.length > 0,
      };
    case "INITIALIZE":
      return {
        ...state,
        size: action.firstState,
        previousSize: SIZE_PRESETS.EMPTY,
        isAnimating: false,
      };
    case "ANIMATION_END":
      // Clear the queue when finished so it doesn't re-run accidentally
      return { ...state, isAnimating: false, animationQueue: [] };
    default:
      return state;
  }
};

export interface DynamicIslandProps extends React.PropsWithChildren {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Optional initial size preset */
  initialSize?: SizePresets;
  /** Optional animation sequence */
  initialAnimation?: Array<{ size: SizePresets; delay: number }>;
}

export function DynamicIsland({
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  initialSize = SIZE_PRESETS.DEFAULT,
  initialAnimation = [],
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

  const initialState: BlobStateType = {
    size: initialSize,
    previousSize: SIZE_PRESETS.EMPTY,
    animationQueue: initialAnimation,
    isAnimating: initialAnimation.length > 0,
  };

  const [state, dispatch] = React.useReducer(blobReducer, initialState);

  React.useEffect(() => {
    const processQueue = async () => {
      // snapshot the queue to avoid issues if it's mutated while processing
      const queue = state.animationQueue.slice();
      for (const step of queue) {
        await new Promise((r) => setTimeout(r, step.delay));
        dispatch({ type: "SET_SIZE", newSize: step.size });
      }
      dispatch({ type: "ANIMATION_END" });
    };
    if (state.animationQueue.length > 0 && !state.isAnimating) processQueue();
    // intentionally depend on the queue reference so processing reacts to queue replacement
  }, [state.animationQueue, state.isAnimating]);

  const setSize = React.useCallback(
    (newSize: SizePresets) => {
      if (state.previousSize !== newSize && newSize !== state.size)
        dispatch({ type: "SET_SIZE", newSize });
    },
    [state.previousSize, state.size]
  );

  const scheduleAnimation = React.useCallback(
    (steps: Array<{ size: SizePresets; delay: number }>) => {
      dispatch({ type: "SCHEDULE_ANIMATION", animationSteps: steps });
    },
    []
  );

  const contextValue = React.useMemo(
    () => ({
      open,
      setOpen,
      setSize,
      scheduleAnimation,
      presets: DynamicIslandSizePresets,
      state,
    }),
    [open, setOpen, setSize, scheduleAnimation, state]
  );

  return (
    <IslandContext.Provider value={contextValue}>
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
  const { open, setOpen, setSize } = useIsland();

  const child = React.Children.only(children) as React.ReactElement<{
    onClick?: (e: React.MouseEvent) => void;
    className?: string;
  }>;

  const onClick: React.MouseEventHandler<Element> = (e) => {
    // allow child's onClick to run
    child?.props?.onClick?.(e);
    // when Trigger is used as a normal button, consumers expect a button event; narrow via cast
    props.onClick?.(e as unknown as React.MouseEvent<HTMLButtonElement>);

    // If opening, set the island to PANEL synchronously so the expansion renders as PANEL immediately
    if (!open) {
      setSize?.("panel");
    } else {
      // when closing, revert to default
      setSize?.(SIZE_PRESETS.DEFAULT);
    }

    setOpen(!open);
  };

  if (asChild) {
    // Merge props into child so consumers can use motion elements etc.
    // eslint-disable-next-line react-hooks/refs
    return React.cloneElement(child, {
      onClick,
      ref,
      className: cn(child.props?.className, className),
      "data-dynamic-island-trigger": true,
      layoutId: "dynamic-island-main",
      ...props,
    } as unknown as Record<string, unknown>);
  }

  return (
    <button
      ref={ref}
      type="button"
      aria-expanded={open}
      onClick={onClick}
      className={cn("inline-flex items-center", className)}
      data-dynamic-island-trigger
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

const min = (a: number, b: number) => (a < b ? a : b);

const calculateDimensions = (
  size: SizePresets,
  screenSize: string,
  currentSize: Preset
): { width: string; height: number } => {
  const isMassiveOnMobile = size === "massive" && screenSize === "mobile";
  const isUltraOnMobile = size === "ultra" && screenSize === "mobile";

  if (isMassiveOnMobile) {
    return { width: "350px", height: MAX_HEIGHT_MOBILE_MASSIVE };
  }

  if (isUltraOnMobile) {
    return { width: "350px", height: MAX_HEIGHT_MOBILE_ULTRA };
  }

  const width = min(currentSize.width, MIN_WIDTH);
  // If preset includes an explicit height, prefer that so panel can be taller than the aspect ratio
  if (currentSize.height)
    return { width: `${width}px`, height: currentSize.height };
  return { width: `${width}px`, height: currentSize.aspectRatio * width };
};

/**
 * Content renders the expanded island panel in a portal. It handles clicks outside
 * and Escape to dismiss. It now also animates to size presets and is responsive.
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
  const { open, setOpen, state, presets } = useIsland();
  const elRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      elRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref)
        (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
    },
    [ref]
  );

  const [mounted, setMounted] = React.useState(false);
  const [screenSize, setScreenSize] = React.useState("desktop");

  React.useEffect(() => {
    setMounted(true);

    function onDocDown(e: MouseEvent) {
      const el = elRef.current;
      if (!el) return;

      const target = e.target as Element | null;

      // If the click is inside the island, ignore it
      if (target && el.contains(target)) return;

      // If the click is inside a known portal (dialog/select) or an element explicitly
      // marked as part of the dynamic island, ignore it as well. This supports
      // popups (e.g., select dropdowns) that render into `document.body`.
      const PORTAL_IGNORE_SELECTOR =
        '[data-dynamic-island-portal], [data-dynamic-island-ignore], [data-slot="dialog-portal"], [data-slot="select-content"]';
      if (target && target.closest && target.closest(PORTAL_IGNORE_SELECTOR))
        return;

      setOpen(false);
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocDown);
    document.addEventListener("keydown", onEsc);

    const handleResize = () => {
      if (window.innerWidth <= 640) setScreenSize("mobile");
      else if (window.innerWidth <= 1024) setScreenSize("tablet");
      else setScreenSize("desktop");
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      document.removeEventListener("mousedown", onDocDown);
      document.removeEventListener("keydown", onEsc);
      window.removeEventListener("resize", handleResize);
    };
  }, [setOpen]);

  // Avoid SSR/hydration mismatch by rendering only after mount
  if (!mounted) return null;

  const container = portalContainer ?? document.body;

  const currentPreset = presets[state.size];
  const dimensions = calculateDimensions(state.size, screenSize, currentPreset);

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-start pointer-events-none",
        align === "start" && "justify-start",
        align === "center" && "justify-center",
        align === "end" && "justify-end"
      )}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            ref={mergedRef}
            layout
            layoutId="dynamic-island-main"
            // Prevent clicks/touches inside the island from bubbling to the document
            // which would otherwise trigger the outside click handler and close it.
            onMouseDown={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            initial={{
              opacity: 0,
              y: side === "bottom" ? 8 : -8,
              scale: 0.98,
              width: dimensions.width,
              height: dimensions.height,
              borderRadius: currentPreset.borderRadius,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              width: dimensions.width,
              height: dimensions.height,
              borderRadius: currentPreset.borderRadius,
              borderColor: "rgba(255,255,255,0.10)",
              boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
            }}
            exit={{ opacity: 0, y: side === "bottom" ? 6 : -6, scale: 0.99 }}
            transition={{ type: "spring", stiffness, damping, duration: 0.22 }}
            className={cn(
              "pointer-events-auto mt-10 bg-black/90 backdrop-blur-xl border shadow-2xl overflow-hidden relative",
              className
            )}
          >
            <div className="w-full h-full" {...props}>
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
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
  SIZE_PRESETS,
  DynamicIslandSizePresets,
};

export function useDynamicIslandSize() {
  // Reuse internal `useIsland` to centralize the context error handling
  return useIsland();
}

export function useScheduledAnimations(
  animations: Array<{ size: SizePresets; delay: number }>
) {
  const { scheduleAnimation } = useDynamicIslandSize();
  React.useEffect(() => {
    if (!animations || animations.length === 0) return;
    scheduleAnimation(animations);
  }, [scheduleAnimation, animations]);
}

// Motion primitive helpers (ported from previous implementation)
type MotionProps = { className?: string; children?: React.ReactNode };

export const DynamicContainer: React.FC<MotionProps> = ({
  className,
  children,
}) => {
  const { state } = useDynamicIslandSize();
  const { size, previousSize } = state;

  const isSizeChanged = size !== previousSize;

  const initialState = {
    opacity: size === previousSize ? 1 : 0,
    scale: size === previousSize ? 1 : 0.9,
    y: size === previousSize ? 0 : 5,
  };

  const animateState = {
    opacity: 1,
    scale: 1,
    y: 0,
  };

  const transition = {
    type: "spring" as const,
    stiffness,
    damping,
    duration: isSizeChanged ? 0.5 : 0.8,
  };

  const willChange = "opacity, transform";

  return (
    <motion.div
      initial={initialState}
      animate={animateState}
      transition={transition}
      exit={{ opacity: 0, filter: "blur(10px)", scale: 0.95, y: 20 }}
      style={{ willChange }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const DynamicDiv: React.FC<MotionProps> = ({ className, children }) => {
  const { state } = useDynamicIslandSize();
  const { size, previousSize } = state;
  const willChange = "opacity, transform";

  return (
    <motion.div
      initial={{
        opacity: size === previousSize ? 1 : 0,
        scale: size === previousSize ? 1 : 0.9,
      }}
      animate={{
        opacity: size === previousSize ? 0 : 1,
        scale: size === previousSize ? 0.9 : 1,
        transition: {
          type: "spring",
          stiffness,
          damping,
        },
      }}
      exit={{ opacity: 0, filter: "blur(10px)", scale: 0 }}
      style={{ willChange }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const DynamicTitle: React.FC<MotionProps> = ({
  className,
  children,
}) => {
  const { state } = useDynamicIslandSize();
  const { size, previousSize } = state;
  const willChange = "opacity, transform";

  return (
    <motion.h3
      className={className}
      initial={{ opacity: 0, scale: 0 }}
      animate={{
        opacity: size === previousSize ? 0 : 1,
        scale: size === previousSize ? 0.9 : 1,
        transition: { type: "spring", stiffness, damping },
      }}
      style={{ willChange }}
    >
      {children}
    </motion.h3>
  );
};

export const DynamicDescription: React.FC<MotionProps> = ({
  className,
  children,
}) => {
  const { state } = useDynamicIslandSize();
  const { size, previousSize } = state;
  const willChange = "opacity, transform";

  return (
    <motion.p
      className={className}
      initial={{ opacity: 0, scale: 0 }}
      animate={{
        opacity: size === previousSize ? 0 : 1,
        scale: size === previousSize ? 0.9 : 1,
        transition: { type: "spring", stiffness, damping },
      }}
      style={{ willChange }}
    >
      {children}
    </motion.p>
  );
};

// Default export (convenience)
export default DynamicIsland;
