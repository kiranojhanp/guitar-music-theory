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
// Constants & Helpers
// -----------------------------------------------------------------------------

const TRANSITION: Transition = {
  type: "spring",
  stiffness: 400,
  damping: 30,
  mass: 0.8,
};

function isComponent(
  child: React.ReactNode,
  name: string
): child is React.ReactElement {
  return (
    React.isValidElement(child) &&
    typeof child.type !== "string" &&
    (child.type as any).displayName === name
  );
}

// -----------------------------------------------------------------------------
// Context
// -----------------------------------------------------------------------------

type DynamicIslandContextValue = {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
};

const DynamicIslandContext = React.createContext<
  DynamicIslandContextValue | undefined
>(undefined);

function useDynamicIsland() {
  const context = React.useContext(DynamicIslandContext);
  if (!context) {
    throw new Error("useDynamicIsland must be used within <DynamicIsland />");
  }
  return context;
}

// -----------------------------------------------------------------------------
// Views
// -----------------------------------------------------------------------------

const DynamicIslandCollapsed = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof motion.div>
>(({ className, children, ...props }, ref) => {
  return (
    <motion.div
      ref={ref}
      // 'layout' ensures this container resizes smoothly with the parent
      layout
      className={cn(
        "flex items-center justify-between px-3 py-2 cursor-pointer select-none w-full",
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
});
DynamicIslandCollapsed.displayName = "DynamicIslandCollapsed";

const DynamicIslandExpanded = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof motion.div>
>(({ className, children, ...props }, ref) => {
  return (
    <motion.div
      ref={ref}
      layout
      className={cn("w-full h-full flex flex-col", className)}
      {...props}
    >
      {children}
    </motion.div>
  );
});
DynamicIslandExpanded.displayName = "DynamicIslandExpanded";

// -----------------------------------------------------------------------------
// Content
// -----------------------------------------------------------------------------

const DynamicIslandContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  const { isOpen, setIsOpen } = useDynamicIsland();
  const willChange = useWillChange();
  const childrenArray = React.Children.toArray(children);

  const collapsedView = childrenArray.find((child) =>
    isComponent(child, "DynamicIslandCollapsed")
  );

  const expandedView = childrenArray.find((child) =>
    isComponent(child, "DynamicIslandExpanded")
  );

  return (
    <motion.div
      ref={ref}
      className={cn("relative w-full h-full", className)}
      style={{ willChange }}
      {...(props as any)}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {isOpen ? (
          <motion.div
            key="expanded"
            // We use 'layout' to prevent the content from jumping
            // We REMOVED scale/blur to allow the container morph to be the visual driver
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }} // Fade faster than the layout spring
            className="w-full h-full"
          >
            {expandedView}
          </motion.div>
        ) : (
          <motion.div
            key="collapsed"
            role="button"
            tabIndex={0}
            // Logic to handle enter key for accessibility
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                setIsOpen(true);
              }
            }}
            onClick={() => setIsOpen(true)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="w-full h-full flex items-center"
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
// Root
// -----------------------------------------------------------------------------

interface DynamicIslandProps
  extends React.ComponentPropsWithoutRef<typeof motion.div> {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  containerClassName?: string;
}

const DynamicIsland = React.forwardRef<HTMLDivElement, DynamicIslandProps>(
  (
    {
      children,
      defaultOpen = false,
      open: controlledOpen,
      onOpenChange,
      className,
      containerClassName,
      ...props
    },
    ref
  ) => {
    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
    const [mounted, setMounted] = React.useState(false);

    const isControlled = controlledOpen !== undefined;
    const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

    const setIsOpen = React.useCallback(
      (value: boolean) => {
        if (!isControlled) {
          setUncontrolledOpen(value);
        }
        onOpenChange?.(value);
      },
      [isControlled, onOpenChange]
    );

    React.useEffect(() => {
      setMounted(true);
    }, []);

    if (!mounted) return null;

    return (
      <DynamicIslandContext.Provider value={{ isOpen, setIsOpen }}>
        {createPortal(
          <div
            className={cn(
              "fixed top-0 left-0 right-0 z-50 flex justify-center pt-4 pointer-events-none",
              containerClassName
            )}
          >
            <MotionConfig transition={TRANSITION}>
              <DismissableLayer
                className="contents"
                onPointerDownOutside={() => {
                  if (isOpen) setIsOpen(false);
                }}
              >
                <motion.div
                  ref={ref}
                  layout
                  className={cn(
                    "relative bg-black text-neutral-50 shadow-lg overflow-hidden",
                    "pointer-events-auto",
                    // The standard sizing for the collapsed state:
                    "min-h-[32px] min-w-[120px]",
                    className
                  )}
                  style={{ borderRadius: 32 }}
                  {...props}
                >
                  {children}
                </motion.div>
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

// -----------------------------------------------------------------------------
// Primitives
// -----------------------------------------------------------------------------

const DynamicIslandTitle = React.forwardRef<
  HTMLHeadingElement,
  React.ComponentPropsWithoutRef<typeof motion.h3>
>(({ className, ...props }, ref) => (
  <motion.h3
    ref={ref}
    // 'layout="position"' ensures that if this element exists in both states,
    // it morphs position instead of fading.
    layout="position"
    className={cn(
      "text-sm font-semibold leading-none tracking-tight",
      className
    )}
    {...props}
  />
));
DynamicIslandTitle.displayName = "DynamicIslandTitle";

const DynamicIslandDescription = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<typeof motion.p>
>(({ className, ...props }, ref) => (
  <motion.p
    ref={ref}
    layout="position"
    className={cn("text-xs text-neutral-400 leading-snug", className)}
    {...props}
  />
));
DynamicIslandDescription.displayName = "DynamicIslandDescription";

// -----------------------------------------------------------------------------
// Exports
// -----------------------------------------------------------------------------

export {
  DynamicIsland,
  DynamicIslandContent,
  DynamicIslandCollapsed,
  DynamicIslandExpanded,
  DynamicIslandTitle,
  DynamicIslandDescription,
  useDynamicIsland,
};
