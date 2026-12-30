import type { Transition, Variants } from "framer-motion";

export const EASINGS = {
  expoOut: [0.22, 1, 0.36, 1] as const,
  quintOut: [0.19, 1, 0.22, 1] as const,
};

export const SPRINGS = {
  snappy: { type: "spring", stiffness: 520, damping: 36, mass: 0.7 } satisfies Transition,
  smooth: { type: "spring", stiffness: 360, damping: 28, mass: 0.85 } satisfies Transition,
  gentle: { type: "spring", stiffness: 240, damping: 26, mass: 1 } satisfies Transition,
  bouncy: { type: "spring", stiffness: 440, damping: 22, mass: 0.75 } satisfies Transition,
  counter: { stiffness: 140, damping: 24, mass: 0.8 },
};

export const pageTransitionVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.24, ease: EASINGS.expoOut },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.16, ease: EASINGS.expoOut },
  },
};

export const fadeSlideUpVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.32, ease: EASINGS.expoOut },
  },
};

export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.035,
      delayChildren: 0.02,
    },
  },
};

export const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 12, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.26, ease: EASINGS.expoOut },
  },
};

export const textSwapVariants: Variants = {
  initial: { opacity: 0, y: 6, filter: "blur(4px)" },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.2, ease: EASINGS.expoOut },
  },
  exit: {
    opacity: 0,
    y: -6,
    filter: "blur(4px)",
    transition: { duration: 0.14, ease: EASINGS.expoOut },
  },
};

export const modalBackdropVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.18 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

export const modalContentVariants: Variants = {
  initial: { opacity: 0, scale: 0.95, y: 12 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: SPRINGS.smooth,
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: 8,
    transition: { duration: 0.14, ease: EASINGS.expoOut },
  },
};