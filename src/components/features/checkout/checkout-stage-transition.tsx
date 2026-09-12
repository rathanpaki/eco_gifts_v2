"use client";

import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import type { CheckoutStage } from "./checkout-progress";

export function CheckoutStageTransition({ children, stage }: { children: ReactNode; stage: CheckoutStage }) {
  return <AnimatePresence initial={false} mode="wait"><StagePanel key={stage}>{children}</StagePanel></AnimatePresence>;
}

function StagePanel({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const present = useIsPresent();
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const heading = root.current?.querySelector<HTMLHeadingElement>("h2");
    if (heading) { heading.tabIndex = -1; heading.focus(); }
  }, []);
  return (
      <motion.div
        ref={root}
        inert={!present}
        aria-hidden={!present}
        animate={{ filter: "blur(0px)", opacity: 1, x: 0 }}
        exit={{ filter: reduced ? "blur(0px)" : "blur(4px)", opacity: 0, x: -18 }}
        initial={{ filter: reduced ? "blur(0px)" : "blur(5px)", opacity: 0, x: 24 }}
        transition={{ damping: 25, stiffness: 230, type: "spring" }}
      >
        {children}
      </motion.div>
  );
}
