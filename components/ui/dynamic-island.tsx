"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  Transition,
  useWillChange,
  Variants,
} from "framer-motion";
import { DismissableLayer } from "@radix-ui/react-dismissable-layer";
import { cn } from "@/lib/utils";

// -----------------------------------------------------------------------------
// Animation Physics & Variants
// -----------------------------------------------------------------------------

const BOUNCE_VARIANTS: Transition = {
  type: "spring",
  stiffness: 400,
  damping: 30,
  mass: 1,
};

// Based on the article: Blur content slightly during the transition
// to smooth out text anti-aliasing artifacts during resize.
const CONTENT_VARIANTS: Variants = {
  expanded: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { type: "spring", duration: 0.3, delay: 0.05 },
  },
  collapsed: {
    opacity: 0,
    scale: 0.9,
    filter: "blur(10px)",
    transition: { duration: 0.1 },
  },
};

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

export function useDynamicIsland() {
  const context = React.useContext(DynamicIslandContext);
  if (!context) {
    throw new Error("useDynamicIsland must be used within <DynamicIsland />");
  }
  return context;
}

// -----------------------------------------------------------------------------
// Container Component (The "Island")
// -----------------------------------------------------------------------------

interface DynamicIslandContainerProps {
  children: React.ReactNode;
  className?: string;
}

const DynamicIslandContainer = React.forwardRef<
  HTMLDivElement,
  DynamicIslandContainerProps
>(({ children, className }, ref) => {
  const { isOpen } = useDynamicIsland();
  const willChange = useWillChange();
  const [isAnimating, setIsAnimating] = React.useState(false);

  // Clean up timer on unmount to prevent memory leaks
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleAnimationStart = () => {
    setIsAnimating(true);

    // Clear any existing timer if the user clicks really fast
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    // Stop the blur after 300ms.
    // This is the "Visual" end of the movement, even if the spring
    // physics keeps moving slightly for another 200-300ms.
    timeoutRef.current = setTimeout(() => {
      setIsAnimating(false);
    }, 300);
  };

  React.useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <motion.div
      ref={ref}
      layout
      initial={false}
      animate={{
        width: isOpen ? "auto" : "fit-content",
        height: isOpen ? "auto" : "fit-content",
        filter: isAnimating ? "blur(2px)" : "blur(0px)",
      }}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 30,
        mass: 1,
        filter: { duration: 0 },
      }}
      onLayoutAnimationStart={handleAnimationStart}
      style={{
        willChange,
        borderRadius: isOpen ? "24px" : "50px",
        backfaceVisibility: "hidden",
      }}
      className={cn(
        "relative overflow-hidden bg-black text-neutral-50 shadow-2xl mx-auto",
        "flex flex-col items-center justify-start",
        "max-w-[calc(100vw-2rem)]",
        className
      )}
    >
      <div className="relative w-full h-full">{children}</div>
    </motion.div>
  );
});
DynamicIslandContainer.displayName = "DynamicIslandContainer";
// -----------------------------------------------------------------------------
// Sub-Components
// -----------------------------------------------------------------------------

export const DynamicIslandCollapsed = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  const { isOpen, setIsOpen } = useDynamicIsland();

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {!isOpen && (
        <motion.button
          key="collapsed"
          type="button"
          layoutId="island-collapsed-content"
          initial={{ opacity: 0, scale: 0.8, filter: "blur(5px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, scale: 0.8, filter: "blur(5px)" }}
          transition={{ duration: 0.2 }}
          onClick={() => setIsOpen(true)}
          className={cn(
            "relative z-10 flex items-center justify-center bg-transparent border-none p-0",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/20 focus-visible:ring-offset-2 focus-visible:ring-offset-black",
            className
          )}
        >
          {children}
        </motion.button>
      )}
    </AnimatePresence>
  );
};

export const DynamicIslandExpanded = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  const { isOpen } = useDynamicIsland();

  return (
    <AnimatePresence mode="popLayout">
      {isOpen && (
        <motion.div
          key="expanded"
          variants={CONTENT_VARIANTS}
          initial="collapsed"
          animate="expanded"
          exit="collapsed"
          className={cn("w-full h-full", "min-w-75 md:min-w-100", className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// -----------------------------------------------------------------------------
// Typography Components
// -----------------------------------------------------------------------------

export const DynamicIslandTitle = ({
  className,
  children,
  ...props
}: React.ComponentProps<"h3">) => (
  <motion.h3
    layout="position"
    className={cn("text-sm font-semibold tracking-tight text-white", className)}
    {...(props as any)}
  >
    {children}
  </motion.h3>
);

export const DynamicIslandDescription = ({
  className,
  children,
  ...props
}: React.ComponentProps<"p">) => (
  <motion.p
    layout="position"
    className={cn("text-xs text-neutral-400 leading-snug", className)}
    {...(props as any)}
  >
    {children}
  </motion.p>
);

// -----------------------------------------------------------------------------
// Root Component
// -----------------------------------------------------------------------------

interface DynamicIslandProps extends React.ComponentPropsWithoutRef<"div"> {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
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
      className,
      ...props
    },
    ref
  ) => {
    // SSR Safe Mounting
    const [mounted, setMounted] = React.useState(false);

    // Internal State
    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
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
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center pointer-events-none">
            <MotionConfig transition={BOUNCE_VARIANTS}>
              <DismissableLayer
                className="pointer-events-auto"
                onPointerDownOutside={() => setIsOpen(false)}
                onFocusOutside={() => setIsOpen(false)}
                onEscapeKeyDown={() => setIsOpen(false)}
              >
                <DynamicIslandContainer ref={ref} className={className}>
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
