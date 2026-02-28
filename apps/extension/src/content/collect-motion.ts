import type { MotionMetrics } from '@picasso/shared';

export function collectMotion(): MotionMetrics {
  const { cssAnimationCount, cssTransitionCount, transitionDurations, durationsInIdealRange, easingFunctions, usesNaturalEasing } = analyzeMotion();
  const hoverFocusCoverage = measureHoverFocusCoverage();
  const { hasScrollAnimations, hasScrollListeners } = detectScrollInteractions();
  const respectsReducedMotion = checkReducedMotion();

  return {
    cssAnimationCount,
    cssTransitionCount,
    transitionDurations,
    durationsInIdealRange,
    easingFunctions,
    usesNaturalEasing,
    hoverFocusCoverage,
    hasScrollAnimations,
    hasScrollListeners,
    respectsReducedMotion,
  };
}

function analyzeMotion() {
  let cssAnimationCount = 0;
  let cssTransitionCount = 0;
  const transitionDurations: number[] = [];
  const easingSet = new Set<string>();
  let durationsInIdealRange = 0;

  // Count keyframe animations
  try {
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          if (rule instanceof CSSKeyframesRule) cssAnimationCount++;
        }
      } catch { /* cross-origin */ }
    }
  } catch { /* ignore */ }

  // Count transitions and collect durations/easing
  const elements = Array.from(document.querySelectorAll('body *')).slice(0, 500);
  elements.forEach(el => {
    const style = window.getComputedStyle(el);
    const transition = style.transition;
    if (transition && transition !== 'all 0s ease 0s' && transition !== 'none') {
      cssTransitionCount++;

      // Parse duration
      const durationMatch = transition.match(/([\d.]+)s/);
      if (durationMatch) {
        const ms = parseFloat(durationMatch[1]) * 1000;
        transitionDurations.push(Math.round(ms));
        if (ms >= 200 && ms <= 800) durationsInIdealRange++;
      }

      // Parse easing
      const easingMatch = transition.match(/(ease-in-out|ease-out|ease-in|ease|linear|cubic-bezier\([^)]+\))/);
      if (easingMatch) easingSet.add(easingMatch[1]);
    }
  });

  const easingFunctions = [...easingSet];
  const naturalEasings = ['ease-out', 'ease-in-out', 'ease'];
  const usesNaturalEasing = easingFunctions.some(e =>
    naturalEasings.includes(e) || e.startsWith('cubic-bezier')
  );

  return {
    cssAnimationCount,
    cssTransitionCount,
    transitionDurations,
    durationsInIdealRange,
    easingFunctions,
    usesNaturalEasing,
  };
}

function measureHoverFocusCoverage(): number {
  const interactive = document.querySelectorAll('button, a[href], input, select, textarea, [role="button"]');
  if (interactive.length === 0) return 0;

  let withStates = 0;
  interactive.forEach(el => {
    const style = window.getComputedStyle(el);
    const hasTransition = style.transition && style.transition !== 'all 0s ease 0s' && style.transition !== 'none';
    const hasCursor = style.cursor === 'pointer';
    const hasOutline = style.outlineStyle !== 'none' || style.outlineWidth !== '0px';
    if (hasTransition || hasCursor || hasOutline) withStates++;
  });

  return Math.round((withStates / interactive.length) * 100) / 100;
}

function detectScrollInteractions(): { hasScrollAnimations: boolean; hasScrollListeners: boolean } {
  let hasScrollAnimations = false;
  let hasScrollListeners = false;

  // Check for IntersectionObserver usage (common for scroll-triggered animations)
  // We can detect elements with animation-related classes or data attributes
  const animatedElements = document.querySelectorAll(
    '[data-aos], [class*="animate-"], [class*="fade-in"], [class*="slide-"], [class*="reveal"], .wow, [data-scroll]'
  );
  if (animatedElements.length > 0) hasScrollAnimations = true;

  // Check for scroll-behavior: smooth
  const htmlStyle = window.getComputedStyle(document.documentElement);
  if (htmlStyle.scrollBehavior === 'smooth') hasScrollListeners = true;

  // Check for position:sticky elements (scroll-based interaction)
  const stickyElements = Array.from(document.querySelectorAll('body *')).slice(0, 300).filter(el => {
    return window.getComputedStyle(el).position === 'sticky';
  });
  if (stickyElements.length > 0) hasScrollListeners = true;

  return { hasScrollAnimations, hasScrollListeners };
}

function checkReducedMotion(): boolean {
  try {
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          if (rule instanceof CSSMediaRule) {
            if (rule.conditionText?.includes('prefers-reduced-motion')) return true;
          }
        }
      } catch { /* cross-origin */ }
    }
  } catch { /* ignore */ }
  return false;
}
