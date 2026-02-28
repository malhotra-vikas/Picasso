import type { ConsistencyMetrics } from '@picasso/shared';

export function collectConsistency(): ConsistencyMetrics {
  const { uniqueButtonStyles, uniqueCardStyles, uniqueInputStyles } = countComponentVariants();
  const { uniqueBorderRadii, uniqueBoxShadows, uniqueOpacityValues } = countVisualTokens();
  const { interactiveElementsWithHover, totalInteractiveElements } = measureInteractionCoverage();
  const navConsistency = checkNavConsistency();
  const { cssCustomPropertyCount, hasDesignSystem } = detectDesignSystem();

  return {
    uniqueButtonStyles,
    uniqueCardStyles,
    uniqueInputStyles,
    uniqueBorderRadii,
    uniqueBoxShadows,
    uniqueOpacityValues,
    interactiveElementsWithHover,
    totalInteractiveElements,
    navConsistency,
    cssCustomPropertyCount,
    hasDesignSystem,
  };
}

function countComponentVariants() {
  const buttonStyleSet = new Set<string>();
  const cardStyleSet = new Set<string>();
  const inputStyleSet = new Set<string>();

  document.querySelectorAll('button, a[role="button"], [class*="btn"], input[type="submit"]').forEach(el => {
    const s = window.getComputedStyle(el);
    const key = `${s.backgroundColor}|${s.borderRadius}|${Math.round(parseFloat(s.fontSize))}`;
    buttonStyleSet.add(key);
  });

  document.querySelectorAll('[class*="card"], [class*="Card"], .panel, [class*="tile"]').forEach(el => {
    const s = window.getComputedStyle(el);
    const key = `${s.borderRadius}|${s.boxShadow?.substring(0, 30)}|${s.backgroundColor}`;
    cardStyleSet.add(key);
  });

  document.querySelectorAll('input:not([type="hidden"]):not([type="submit"]), textarea, select').forEach(el => {
    const s = window.getComputedStyle(el);
    const key = `${s.borderRadius}|${s.border}|${s.backgroundColor}`;
    inputStyleSet.add(key);
  });

  return {
    uniqueButtonStyles: buttonStyleSet.size,
    uniqueCardStyles: cardStyleSet.size,
    uniqueInputStyles: inputStyleSet.size,
  };
}

function countVisualTokens() {
  const borderRadii = new Set<string>();
  const boxShadows = new Set<string>();
  const opacities = new Set<string>();

  const elements = Array.from(document.querySelectorAll('body *')).slice(0, 500);

  elements.forEach(el => {
    const s = window.getComputedStyle(el);
    const br = s.borderRadius;
    if (br && br !== '0px') borderRadii.add(br);

    const bs = s.boxShadow;
    if (bs && bs !== 'none') boxShadows.add(bs);

    const op = s.opacity;
    if (op && op !== '1') opacities.add(op);
  });

  return {
    uniqueBorderRadii: borderRadii.size,
    uniqueBoxShadows: boxShadows.size,
    uniqueOpacityValues: opacities.size,
  };
}

function measureInteractionCoverage() {
  const interactiveSelectors = 'button, a[href], input, select, textarea, [role="button"], [tabindex]:not([tabindex="-1"])';
  const elements = document.querySelectorAll(interactiveSelectors);
  let withHover = 0;

  // We can't directly detect :hover styles from JS, but we can check for transition
  // properties which usually indicate hover states exist
  elements.forEach(el => {
    const style = window.getComputedStyle(el);
    const hasTransition = style.transition && style.transition !== 'all 0s ease 0s' && style.transition !== 'none';
    const hasCursor = style.cursor === 'pointer';
    if (hasTransition || hasCursor) withHover++;
  });

  return {
    interactiveElementsWithHover: withHover,
    totalInteractiveElements: elements.length,
  };
}

function checkNavConsistency(): boolean {
  const navs = document.querySelectorAll('nav, [role="navigation"]');
  if (navs.length <= 1) return true;

  // Check if multiple navs share similar structure
  const structures = Array.from(navs).map(nav => {
    const links = nav.querySelectorAll('a').length;
    const style = window.getComputedStyle(nav);
    return `${links}|${style.display}|${style.flexDirection}`;
  });

  const uniqueStructures = new Set(structures);
  return uniqueStructures.size <= 2;
}

function detectDesignSystem(): { cssCustomPropertyCount: number; hasDesignSystem: boolean } {
  let propCount = 0;
  let hasDesignSystem = false;

  // Check for known frameworks
  const html = document.documentElement;
  const classes = (html.className + ' ' + (document.body.className ?? '')).toLowerCase();
  const frameworks = ['tailwind', 'bootstrap', 'chakra', 'mui', 'mantine', 'antd', 'ant-', 'radix'];
  if (frameworks.some(f => classes.includes(f))) hasDesignSystem = true;

  // Check for Tailwind via utility classes
  const firstDiv = document.querySelector('div[class]');
  if (firstDiv) {
    const cls = firstDiv.className;
    if (/\b(flex|grid|p-|m-|text-|bg-|rounded|shadow)\b/.test(cls)) hasDesignSystem = true;
  }

  // Count CSS custom properties
  try {
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          const text = rule.cssText ?? '';
          const matches = text.match(/--[\w-]+/g);
          if (matches) propCount += matches.length;
        }
      } catch { /* cross-origin */ }
    }
  } catch { /* ignore */ }

  return { cssCustomPropertyCount: propCount, hasDesignSystem };
}
