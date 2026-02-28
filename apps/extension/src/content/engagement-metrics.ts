import type { EngagementMetrics } from '@picasso/shared';

export function collectEngagementMetrics(): EngagementMetrics {
  const bodyText = document.body.innerText ?? '';
  const wordCount = bodyText.split(/\s+/).filter((w) => w.length > 0).length;

  return {
    wordCount,
    estimatedReadingTimeMin: Math.ceil(wordCount / 200),
    interactiveElementCount: countInteractiveElements(),
    imageCount: document.querySelectorAll('img, picture source').length,
    imageWithAltCount: document.querySelectorAll('img[alt]:not([alt=""])').length,
    videoCount: document.querySelectorAll('video, iframe[src*="youtube"], iframe[src*="vimeo"]').length,
    lazyLoadedImageCount: document.querySelectorAll('img[loading="lazy"], img[data-src]').length,
    sectionCount: document.querySelectorAll('section, article, main > div').length,
    hasStickyNav: detectStickyNav(),
    hasScrollProgressIndicator: detectScrollProgress(),
    thirdPartyScriptEstimate: estimateThirdPartyScripts(),
    cssAnimationCount: countAnimations(),
    cssTransitionCount: countTransitions(),
  };
}

function countInteractiveElements(): number {
  let count = 0;
  const elements = document.querySelectorAll('button, a, input, select, textarea, [role="button"], [tabindex]');
  count += elements.length;

  // Also count elements with cursor:pointer that aren't already counted
  const allElements = document.querySelectorAll('body *');
  allElements.forEach((el) => {
    const style = window.getComputedStyle(el);
    if (
      style.cursor === 'pointer' &&
      !el.matches('button, a, input, select, textarea, [role="button"]')
    ) {
      count++;
    }
  });

  return count;
}

function detectStickyNav(): boolean {
  const navElements = document.querySelectorAll('nav, header, [role="navigation"]');
  for (const nav of navElements) {
    const style = window.getComputedStyle(nav);
    if (style.position === 'sticky' || style.position === 'fixed') {
      return true;
    }
  }
  return false;
}

function detectScrollProgress(): boolean {
  // Look for common scroll progress indicator patterns
  const progressElements = document.querySelectorAll(
    '[class*="progress"], [class*="scroll-indicator"], [role="progressbar"]'
  );
  for (const el of progressElements) {
    const rect = el.getBoundingClientRect();
    // Typically thin horizontal bars at top of page
    if (rect.height < 10 && rect.width > window.innerWidth * 0.5 && rect.top < 80) {
      return true;
    }
  }
  return false;
}

function estimateThirdPartyScripts(): number {
  const scripts = document.querySelectorAll('script[src]');
  const currentHost = window.location.hostname;
  let thirdParty = 0;

  scripts.forEach((script) => {
    const src = script.getAttribute('src') ?? '';
    try {
      const url = new URL(src, window.location.origin);
      if (url.hostname !== currentHost) thirdParty++;
    } catch {
      // relative URL = first-party
    }
  });

  return thirdParty;
}

function countAnimations(): number {
  let count = 0;
  const sheets = document.styleSheets;
  try {
    for (const sheet of sheets) {
      try {
        for (const rule of sheet.cssRules) {
          if (rule instanceof CSSKeyframesRule) count++;
        }
      } catch {
        // Cross-origin stylesheet, skip
      }
    }
  } catch {
    // ignore
  }
  return count;
}

function countTransitions(): number {
  let count = 0;
  const elements = document.querySelectorAll('body *');
  const sample = Array.from(elements).slice(0, 500);

  sample.forEach((el) => {
    const style = window.getComputedStyle(el);
    if (style.transition && style.transition !== 'all 0s ease 0s' && style.transition !== 'none') {
      count++;
    }
  });

  return count;
}
