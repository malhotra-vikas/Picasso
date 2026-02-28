import type { ResponsivenessMetrics } from '@picasso/shared';

export function collectResponsiveness(): ResponsivenessMetrics {
  const hasViewportMeta = !!document.querySelector('meta[name="viewport"]');
  const { mediaQueryCount, breakpoints } = analyzeMediaQueries();
  const { smallTouchTargets, totalTouchTargets } = measureTouchTargets();
  const usesResponsiveImages = document.querySelectorAll('img[srcset], picture source[srcset]').length > 0;
  const relativeUnitUsage = measureRelativeUnits();
  const hasMobileNav = detectMobileNav();

  return {
    hasViewportMeta,
    mediaQueryCount,
    breakpoints,
    smallTouchTargets,
    totalTouchTargets,
    usesResponsiveImages,
    relativeUnitUsage,
    hasMobileNav,
  };
}

function analyzeMediaQueries(): { mediaQueryCount: number; breakpoints: number[] } {
  let count = 0;
  const bpSet = new Set<number>();

  try {
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          if (rule instanceof CSSMediaRule) {
            count++;
            const match = rule.conditionText?.match(/(\d+)px/g);
            if (match) {
              match.forEach(m => bpSet.add(parseInt(m)));
            }
          }
        }
      } catch { /* cross-origin */ }
    }
  } catch { /* ignore */ }

  return {
    mediaQueryCount: count,
    breakpoints: [...bpSet].sort((a, b) => a - b),
  };
}

function measureTouchTargets(): { smallTouchTargets: number; totalTouchTargets: number } {
  const interactive = document.querySelectorAll('button, a[href], input, select, textarea, [role="button"]');
  let small = 0;

  interactive.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      if (rect.width < 44 || rect.height < 44) small++;
    }
  });

  return { smallTouchTargets: small, totalTouchTargets: interactive.length };
}

function measureRelativeUnits(): number {
  let totalProperties = 0;
  let relativeProperties = 0;
  const relativeUnits = /\d+(rem|em|%|vw|vh|vmin|vmax)\b/;
  const fixedUnits = /\d+px\b/;

  try {
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          if (!(rule instanceof CSSStyleRule)) continue;
          const text = rule.cssText ?? '';
          // Check sizing/spacing properties
          const sizeProps = text.match(/(font-size|margin|padding|width|height|gap|line-height):[^;]+/g);
          if (sizeProps) {
            sizeProps.forEach(prop => {
              totalProperties++;
              if (relativeUnits.test(prop)) relativeProperties++;
            });
          }
        }
      } catch { /* cross-origin */ }
    }
  } catch { /* ignore */ }

  return totalProperties > 0 ? Math.round((relativeProperties / totalProperties) * 100) / 100 : 0;
}

function detectMobileNav(): boolean {
  // Check for common hamburger menu patterns
  const hamburgerPatterns = document.querySelectorAll(
    '[class*="hamburger"], [class*="menu-toggle"], [class*="mobile-menu"], [class*="nav-toggle"], ' +
    '[aria-label*="menu"], [aria-label*="Menu"], [class*="burger"], button[class*="nav"]'
  );
  if (hamburgerPatterns.length > 0) return true;

  // Check for hidden nav elements (display:none on mobile-first)
  const navs = document.querySelectorAll('nav, [role="navigation"]');
  for (const nav of navs) {
    const style = window.getComputedStyle(nav);
    if (style.display === 'none' || style.visibility === 'hidden') return true;
  }

  // Check for drawer/offcanvas patterns
  const drawers = document.querySelectorAll(
    '[class*="drawer"], [class*="offcanvas"], [class*="sidebar"][class*="nav"], [class*="mobile-nav"]'
  );
  if (drawers.length > 0) return true;

  return false;
}
