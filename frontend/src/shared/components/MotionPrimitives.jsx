import { motion } from "framer-motion";

/** Refined editorial deceleration curve — calm, dignified, never bouncy. */
export const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

export const VIEWPORT_ONCE = { once: true, amount: "some" };

/**
 * Scroll-triggered fade + subtle vertical rise.
 * Uses GPU-only opacity & transform and amount: "some" so tall sections
 * never stay stuck hidden on compact mobile viewports.
 */
export function FadeIn({
  children,
  className = "",
  delay = 0,
  duration = 0.55,
  y = 18,
  as = "div",
}) {
  const Component = motion[as] || motion.div;
  return (
    <Component
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </Component>
  );
}

/**
 * Mount-triggered entrance for above-the-fold hero content.
 */
export function HeroReveal({
  children,
  className = "",
  delay = 0,
  duration = 0.55,
  y = 16,
  as = "div",
}) {
  const Component = motion[as] || motion.div;
  return (
    <Component
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </Component>
  );
}

const staggerContainerVariants = (stagger = 0.08, delayChildren = 0) => ({
  hidden: {},
  visible: {
    transition: {
      staggerChildren: stagger,
      delayChildren,
    },
  },
});

const staggerItemVariants = (y = 18, duration = 0.5) => ({
  hidden: { opacity: 0, y },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration, ease: EDITORIAL_EASE },
  },
});

export function StaggerGroup({
  children,
  className = "",
  stagger = 0.08,
  delayChildren = 0.04,
  immediate = false,
}) {
  if (immediate) {
    return (
      <motion.div
        variants={staggerContainerVariants(stagger, delayChildren)}
        initial="hidden"
        animate="visible"
        className={className}
      >
        {children}
      </motion.div>
    );
  }
  return (
    <motion.div
      variants={staggerContainerVariants(stagger, delayChildren)}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
  y = 18,
  duration = 0.5,
  hoverLift = false,
}) {
  return (
    <motion.div
      variants={staggerItemVariants(y, duration)}
      whileHover={
        hoverLift
          ? { y: -4, transition: { duration: 0.25, ease: EDITORIAL_EASE } }
          : undefined
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}
