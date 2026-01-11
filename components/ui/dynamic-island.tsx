"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { createPortal } from "react-dom";
import { useControllableState } from "@radix-ui/react-use-controllable-state";
import { DismissableLayer } from "@radix-ui/react-dismissable-layer";
import { FocusScope } from "@radix-ui/react-focus-scope";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";

// -----------------------------------------------------------------------------
// Context
// -----------------------------------------------------------------------------

interface DynamicIslandContextType {
  isOpen: boolean;
  setIsOpen: (v: boolean) => void;
}

const DynamicIslandContext =
  React.createContext<DynamicIslandContextType | null>(null);

export function useDynamicIsland() {
  const context = React.useContext(DynamicIslandContext);
  if (!context) {
    throw new Error("useDynamicIsland must be used within <DynamicIsland>");
  }
  return context;
}

// -----------------------------------------------------------------------------
// Root Component
// -----------------------------------------------------------------------------

interface DynamicIslandProps extends React.HTMLAttributes<HTMLDivElement> {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  /**
   * Class for the positioning wrapper.
   * Default: "fixed top-6 left-0 right-0 z-50 flex justify-center pointer-events-none"
   */
  wrapperClassName?: string;
  /**
   * If true, renders inline instead of portaling to document.body.
   * Useful for absolute positioning relative to a specific parent (like a video player).
   */
  disablePortal?: boolean;
}

export const DynamicIsland = React.forwardRef<
  HTMLDivElement,
  DynamicIslandProps
>(
  (
    {
      children,
      defaultOpen = false,
      open,
      onOpenChange,
      className,
      wrapperClassName,
      disablePortal = false,
      ...props
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useControllableState({
      prop: open,
      defaultProp: defaultOpen,
      onChange: onOpenChange,
    });

    const IslandContent = (
      <DynamicIslandContext.Provider
        value={{ isOpen: !!isOpen, setIsOpen: setIsOpen! }}
      >
        <div
          className={cn(
            // Base positioning (defaulting to top fixed)
            "fixed left-0 right-0 z-50 flex justify-center pointer-events-none",
            // If no wrapper class provided, default to top-6
            !wrapperClassName && "top-6",
            wrapperClassName
          )}
        >
          <DismissableLayer
            asChild
            className="pointer-events-auto"
            onPointerDownOutside={() => setIsOpen!(false)}
            onEscapeKeyDown={() => setIsOpen!(false)}
            onFocusOutside={(e) => e.preventDefault()}
          >
            <div
              ref={ref}
              data-state={isOpen ? "open" : "closed"}
              className={cn(
                "relative bg-black text-white overflow-hidden",
                "will-change-[width,height,border-radius]",
                "transition-all duration-300 ease-spring",
                "shadow-[0px_4px_24px_rgba(0,0,0,0.2)] border border-white/10",
                "h-11 rounded-[24px] w-37.5", // Default Collapsed Size
                "data-[state=open]:rounded-[32px]",
                className
              )}
              {...props}
            >
              {children}
            </div>
          </DismissableLayer>
        </div>
      </DynamicIslandContext.Provider>
    );

    if (disablePortal) return IslandContent;

    // Safe portal rendering - only on client side
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
      setMounted(true);
    }, []);

    if (!mounted) return null;

    return createPortal(IslandContent, document.body);
  }
);
DynamicIsland.displayName = "DynamicIsland";

// -----------------------------------------------------------------------------
// Collapsed View
// -----------------------------------------------------------------------------

export const DynamicIslandCollapsed = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ children, className, ...props }, ref) => {
  const { setIsOpen, isOpen } = useDynamicIsland();

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => setIsOpen(true)}
      disabled={isOpen}
      className={cn(
        "absolute top-0 left-0 right-0 h-11 z-10 flex items-center justify-center cursor-pointer",
        "transition-opacity duration-300 ease-in-out",
        "opacity-100 delay-100",
        "outline-none focus-visible:ring-2 focus-visible:ring-white/20 focus-visible:ring-offset-2 focus-visible:ring-offset-black",
        "rounded-[24px]",
        className
      )}
      style={{
        opacity: isOpen ? 0 : 1,
        pointerEvents: isOpen ? "none" : "auto",
        transitionDelay: isOpen ? "0ms" : "100ms",
      }}
      {...props}
    >
      <div className="select-none pointer-events-none w-full h-full flex items-center justify-center">
        {children}
      </div>
    </button>
  );
});
DynamicIslandCollapsed.displayName = "DynamicIslandCollapsed";

// -----------------------------------------------------------------------------
// Expanded View
// -----------------------------------------------------------------------------

interface DynamicIslandExpandedProps
  extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
}

export const DynamicIslandExpanded = React.forwardRef<
  HTMLDivElement,
  DynamicIslandExpandedProps
>(({ children, className, title = "Dynamic Island", ...props }, ref) => {
  const { isOpen } = useDynamicIsland();

  return (
    <div
      ref={ref}
      aria-hidden={!isOpen}
      className={cn(
        "absolute inset-0 w-full h-full flex flex-col",
        "transition-all ease-in-out",
        isOpen
          ? "opacity-100 visible pointer-events-auto duration-300 delay-100"
          : "opacity-0 invisible pointer-events-none duration-75 delay-0",
        className
      )}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dynamic-island-title"
      {...props}
    >
      <VisuallyHidden.Root id="dynamic-island-title">
        {title}
      </VisuallyHidden.Root>
      <FocusScope trapped={isOpen} loop>
        {children}
      </FocusScope>
    </div>
  );
});
DynamicIslandExpanded.displayName = "DynamicIslandExpanded";
