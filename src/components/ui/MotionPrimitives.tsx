"use client";

import React, { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  EASINGS,
  SPRINGS,
  fadeSlideUpVariants,
  staggerContainerVariants,
  staggerItemVariants,
  textSwapVariants,
} from "@/lib/animations";
import { cn } from "@/lib/utils";

/**
 * Smoothly animates text swaps with fade + vertical slide + subtle blur.
 */
export function AnimatedText({
  text,
  className,
  as = "span",
}: {
  text: string | number;
  className?: string;
  as?: "span" | "p" | "h1" | "h2" | "h3" | "div";
}) {
  const Component = motion[as];
  return (
    <AnimatePresence mode="wait" initial={false}>
      <Component
        key={String(text)}
        variants={textSwapVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className={cn("inline-block", className)}
      >
        {text}
      </Component>
    </AnimatePresence>
  );
}

/**
 * Spring-interpolated numeric counter for ratings, counts, and stats.
 */
export function AnimatedNumber({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  className,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const spring = useSpring(value, SPRINGS.counter);
  const display = useTransform(spring, (latest) =>
    decimals > 0
      ? latest.toFixed(decimals)
      : Math.round(latest).toLocaleString()
  );
  const [rendered, setRendered] = useState(() =>
    decimals > 0 ? value.toFixed(decimals) : Math.round(value).toLocaleString()
  );

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  useEffect(() => {
    const unsub = display.on("change", (v) => setRendered(v));
    return () => unsub();
  }, [display]);

  return (
    <span className={cn("tabular-nums", className)}>
      {prefix}
      {rendered}
      {suffix}
    </span>
  );
}

/**
 * Top scroll progress indicator powered by useScroll + useSpring.
 */
export function ScrollProgressBar({
  colorClass = "from-violet-500 via-fuchsia-400 to-rose-400",
}: {
  colorClass?: string;
}) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-[90] h-[2px] origin-left bg-gradient-to-r",
        colorClass
      )}
    />
  );
}

/**
 * Viewport-triggered section reveal (once: true, amount: "some").
 */
export function ScrollReveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      variants={fadeSlideUpVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: "some" }}
      transition={{ delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered grid container with smooth layout transitions on filter/sort.
 */
export function StaggerGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      layout
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={staggerItemVariants}
      layout
      transition={{ duration: 0.24, ease: EASINGS.expoOut }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Fluid height accordion/collapsible wrapper.
 */
export function AnimatedAccordion({
  isOpen,
  children,
  className,
}: {
  isOpen: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.24, ease: EASINGS.expoOut }}
          className={cn("overflow-hidden", className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}