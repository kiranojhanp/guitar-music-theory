"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  Transition,
  useWillChange,
} from "framer-motion";
import { DismissableLayer } from "@radix-ui/react-dismissable-layer";
import { cn } from "@/lib/utils";

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const ISLAND_TRANSITION = {
  type: "spring",
  stiffness: 500, // Higher stiffness = Faster "Snap"
  damping: 30, // Balanced damping = No wobbling
  mass: 1, // Standard weight
} as Transition;

// -----------------------------------------------------------------------------
// Context
// -----------------------------------------------------------------------------

type DynamicIslandContextValue = {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  uniqueId: string;
};

const DynamicIslandContext = React.createContext<
  DynamicIslandContextValue | undefined
>(undefined);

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

export const DynamicIslandCollapsedBase = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof motion.div>
>(({ className, children, ...props }, ref) => {
  const { setIsOpen } = useDynamicIsland();

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setIsOpen(true);
    }
  };

  return (
    <motion.div
      ref={ref}
      className={cn("cursor-pointer select-none", className)}
      onClick={() => setIsOpen(true)}
      onKeyDown={handleKeyDown}
      whileTap={{ scale: 0.9 }}
      transition={{ type: "spring", stiffness: 400, damping: 10 }}
      role="button"
      tabIndex={0}
      {...props}
    >
      {children}
    </motion.div>
  );
});

export const DynamicIslandCollapsed = Object.assign(
  DynamicIslandCollapsedBase,
  {
    islandType: "collapsed",
  }
);

DynamicIslandCollapsed.displayName = "DynamicIslandCollapsed";

export const DynamicIslandExpandedBase = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof motion.div>
>(({ className, children, ...props }, ref) => {
  return (
    <motion.div
      ref={ref}
      className={cn("w-full h-full overflow-hidden backface-hidden", className)}
      {...props}
    >
      {children}
    </motion.div>
  );
});

export const DynamicIslandExpanded = Object.assign(DynamicIslandExpandedBase, {
  islandType: "expanded",
});

DynamicIslandExpanded.displayName = "DynamicIslandExpanded";

export const DynamicIslandTitle = React.forwardRef<
  HTMLHeadingElement,
  React.ComponentPropsWithoutRef<typeof motion.h3>
>(({ className, ...props }, ref) => (
  <motion.h3
    ref={ref}
    layout="position"
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.9 }}
    transition={{ duration: 0.2, ease: "easeOut" }}
    className={cn(
      "text-sm font-semibold tracking-tight text-white",
      "whitespace-nowrap",
      className
    )}
    {...props}
  />
));
DynamicIslandTitle.displayName = "DynamicIslandTitle";

export const DynamicIslandDescription = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<typeof motion.p>
>(({ className, ...props }, ref) => (
  <motion.p
    ref={ref}
    // Entry Animation
    initial={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.05 } }}
    // We delay slightly (0.1s) so the container has time to grow first
    transition={{ duration: 0.3, delay: 0.1, ease: "easeOut" }}
    className={cn("text-xs text-neutral-400 leading-snug", className)}
    {...props}
  />
));
DynamicIslandDescription.displayName = "DynamicIslandDescription";

// -----------------------------------------------------------------------------
// Content Wrapper
// -----------------------------------------------------------------------------

type IslandComponent = React.ReactElement & {
  type: { islandType?: string };
};

export const DynamicIslandContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  const { isOpen, uniqueId } = useDynamicIsland();
  const willChange = useWillChange();

  const childrenArray = React.Children.toArray(children) as IslandComponent[];
  const collapsedView = childrenArray.find(
    (child) =>
      React.isValidElement(child) && child.type.islandType === "collapsed"
  );

  const expandedView = childrenArray.find(
    (child) =>
      React.isValidElement(child) && child.type.islandType === "expanded"
  );

  if (!collapsedView || !expandedView) {
    console.warn(
      "DynamicIslandContent requires both <DynamicIslandCollapsed> and <DynamicIslandExpanded> children."
    );
  }

  return (
    <motion.div
      ref={ref}
      layout
      layoutId={`dynamic-island-${uniqueId}`}
      className={cn(
        "relative overflow-hidden bg-neutral-950 text-neutral-50 shadow-2xl",
        "rounded-[32px]",
        className
      )}
      style={{ willChange }}
      {...(props as any)}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {isOpen ? (
          <motion.div
            key="expanded"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="w-full h-full"
          >
            {expandedView}
          </motion.div>
        ) : (
          <motion.div
            key="collapsed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="w-full h-full"
          >
            {collapsedView}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});
DynamicIslandContent.displayName = "DynamicIslandContent";

// -----------------------------------------------------------------------------
// Root Component
// -----------------------------------------------------------------------------

interface DynamicIslandProps extends React.ComponentPropsWithoutRef<"div"> {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  vertical?: "top" | "bottom";
  horizontal?: "center" | "left" | "right";
  id?: string;
}

export const DynamicIsland = React.forwardRef<
  HTMLDivElement,
  DynamicIslandProps
>(
  (
    {
      children,
      defaultOpen = false,
      open: controlledOpen,
      onOpenChange,
      vertical = "bottom",
      horizontal = "center",
      className,
      ...props
    },
    ref
  ) => {
    // 1. SSR Fix: Track mounting state
    const [mounted, setMounted] = React.useState(false);

    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
    const isControlled = controlledOpen !== undefined;
    const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

    const generatedId = React.useId();
    const uniqueId = props.id || generatedId;

    const setIsOpen = React.useCallback(
      (value: boolean) => {
        if (!isControlled) {
          setUncontrolledOpen(value);
        }
        onOpenChange?.(value);
      },
      [isControlled, onOpenChange]
    );

    // 2. SSR Fix: Only set mounted to true after hydration
    React.useEffect(() => {
      setMounted(true);
    }, []);

    const positionClasses = cn("fixed z-50 flex pointer-events-none", {
      "top-4": vertical === "top",
      "bottom-4": vertical === "bottom",
      "justify-center left-0 right-0": horizontal === "center",
      "justify-start left-4": horizontal === "left",
      "justify-end right-4": horizontal === "right",
    });

    // 3. SSR Fix: Return null if running on server
    if (!mounted) return null;

    return (
      <DynamicIslandContext.Provider value={{ isOpen, setIsOpen, uniqueId }}>
        {createPortal(
          <div className={positionClasses}>
            <MotionConfig transition={ISLAND_TRANSITION}>
              <DismissableLayer
                className="pointer-events-auto"
                onPointerDownOutside={() => setIsOpen(false)}
                onFocusOutside={() => setIsOpen(false)}
              >
                <div
                  className={cn("flex flex-col items-center", className)}
                  ref={ref}
                  {...props}
                >
                  {children}
                </div>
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
