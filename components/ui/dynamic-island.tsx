"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  type HTMLMotionProps,
} from "framer-motion";
import { DismissableLayer } from "@radix-ui/react-dismissable-layer";
import { FocusScope } from "@radix-ui/react-focus-scope";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import { useControllableState } from "@radix-ui/react-use-controllable-state";
import { cn } from "@/lib/utils";

// -----------------------------------------------------------------------------
// Constants & Configuration
// -----------------------------------------------------------------------------

const ISLAND_CONFIG = {
  // Physics for the container resize
  spring: {
    type: "spring",
    stiffness: 300,
    damping: 30,
    mass: 1,
  },
  // Fade timings for content
  animation: {
    collapsed: {
      duration: 0.1,
    },
    expanded: {
      durationIn: 0.3,
      durationOut: 0.05,
      delayIn: 0.1,
    },
    opacity: {
      hidden: 0,
      visible: 1,
    },
  },
  // Sizing constraints
  dimensions: {
    collapsedHeight: 46,
    collapsedMinWidth: 100,
    borderRadiusOpen: 28,
    borderRadiusClosed: 24,
  },
  // Visual styles
  visuals: {
    shadow: {
      open: "shadow-[0_8px_40px_rgba(0,0,0,0.22)] border border-white/10",
      closed: "shadow-[0_2px_10px_rgba(0,0,0,0.1)] border border-transparent",
    },
    base: "bg-black text-neutral-50",
  },
  // Z-index and positioning
  layout: {
    zIndex: "z-50",
    topOffset: "top-6",
  },
} as const;

// -----------------------------------------------------------------------------
// Context
// -----------------------------------------------------------------------------

interface DynamicIslandContextValue {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
}

const DynamicIslandContext =
  React.createContext<DynamicIslandContextValue | null>(null);

export function useDynamicIsland() {
  const context = React.useContext(DynamicIslandContext);
  if (!context) {
    throw new Error("useDynamicIsland must be used within <DynamicIsland />");
  }
  return context;
}

// -----------------------------------------------------------------------------
// Sub-Components
// -----------------------------------------------------------------------------

interface DynamicIslandContainerProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
}

const DynamicIslandContainer = React.forwardRef<
  HTMLDivElement,
  DynamicIslandContainerProps
>(({ children, className, ...props }, ref) => {
  const { isOpen } = useDynamicIsland();

  return (
    <motion.div
      ref={ref}
      layout
      initial={false}
      animate={{
        borderRadius: isOpen
          ? ISLAND_CONFIG.dimensions.borderRadiusOpen
          : ISLAND_CONFIG.dimensions.borderRadiusClosed,
      }}
      transition={ISLAND_CONFIG.spring}
      className={cn(
        "relative mx-auto flex flex-col items-center justify-start overflow-hidden",
        "transition-colors duration-300",
        ISLAND_CONFIG.visuals.base,
        isOpen
          ? ISLAND_CONFIG.visuals.shadow.open
          : ISLAND_CONFIG.visuals.shadow.closed,
        className
      )}
      style={{
        willChange: "width, height, border-radius",
        transform: "translate3d(0,0,0)",
        backfaceVisibility: "hidden",
        minWidth: isOpen ? 0 : ISLAND_CONFIG.dimensions.collapsedMinWidth,
        height: isOpen ? "auto" : ISLAND_CONFIG.dimensions.collapsedHeight,
      }}
      {...props}
    >
      <div className="relative h-full w-full">{children}</div>
    </motion.div>
  );
});
DynamicIslandContainer.displayName = "DynamicIslandContainer";

export function DynamicIslandCollapsed({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { isOpen, setIsOpen } = useDynamicIsland();

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {!isOpen && (
        <motion.button
          key="collapsed"
          type="button"
          initial={{ opacity: ISLAND_CONFIG.animation.opacity.hidden }}
          animate={{ opacity: ISLAND_CONFIG.animation.opacity.visible }}
          exit={{ opacity: ISLAND_CONFIG.animation.opacity.hidden }}
          transition={{ duration: ISLAND_CONFIG.animation.collapsed.duration }}
          onClick={() => setIsOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-controls="dynamic-island-content"
          className={cn(
            "flex h-full w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap z-20",
            "outline-none focus-visible:ring-2 focus-visible:ring-white/20",
            className
          )}
        >
          {children}
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export function DynamicIslandExpanded({
  children,
  className,
  title = "Dynamic Island",
}: {
  children: React.ReactNode;
  className?: string;
  title?: string;
}) {
  const { isOpen } = useDynamicIsland();

  return (
    <AnimatePresence mode="popLayout">
      {isOpen && (
        <motion.div
          key="expanded"
          initial={{ opacity: ISLAND_CONFIG.animation.opacity.hidden }}
          animate={{
            opacity: ISLAND_CONFIG.animation.opacity.visible,
            transition: {
              duration: ISLAND_CONFIG.animation.expanded.durationIn,
              delay: ISLAND_CONFIG.animation.expanded.delayIn,
            },
          }}
          exit={{
            opacity: ISLAND_CONFIG.animation.opacity.hidden,
            transition: {
              duration: ISLAND_CONFIG.animation.expanded.durationOut,
            },
          }}
          className={cn("w-full overflow-hidden", className)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="dynamic-island-title"
          id="dynamic-island-content"
        >
          <VisuallyHidden.Root id="dynamic-island-title">
            {title}
          </VisuallyHidden.Root>
          <FocusScope loop trapped>
            {children}
          </FocusScope>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// -----------------------------------------------------------------------------
// Root Component
// -----------------------------------------------------------------------------

interface DynamicIslandProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const DynamicIsland = React.forwardRef<
  HTMLDivElement,
  DynamicIslandProps
>(
  (
    { children, defaultOpen = false, open, onOpenChange, className, ...props },
    ref
  ) => {
    const [mounted, setMounted] = React.useState(false);
    const [isOpen, setIsOpen] = useControllableState({
      prop: open,
      defaultProp: defaultOpen,
      onChange: onOpenChange,
    });

    React.useEffect(() => {
      setMounted(true);
    }, []);

    if (!mounted) return null;

    return (
      <DynamicIslandContext.Provider
        value={{ isOpen: !!isOpen, setIsOpen: (value) => setIsOpen(value) }}
      >
        {createPortal(
          <div
            className={cn(
              "fixed left-0 right-0 flex flex-col items-center pointer-events-none",
              ISLAND_CONFIG.layout.topOffset,
              ISLAND_CONFIG.layout.zIndex
            )}
          >
            <MotionConfig transition={ISLAND_CONFIG.spring}>
              <DismissableLayer
                asChild
                className="pointer-events-auto"
                onPointerDownOutside={() => setIsOpen(false)}
                onFocusOutside={(event) => event.preventDefault()}
                onEscapeKeyDown={() => setIsOpen(false)}
              >
                <DynamicIslandContainer
                  ref={ref}
                  className={className}
                  {...props}
                >
                  {children}
                </DynamicIslandContainer>
              </DismissableLayer>
            </MotionConfig>
          </div>,
          document.body
        )}
      </DynamicIslandContext.Provider>
    );
  }
);
DynamicIsland.displayName = "DynamicIsland";
