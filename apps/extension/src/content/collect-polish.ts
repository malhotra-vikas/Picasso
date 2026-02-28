import type { PolishMetrics } from '@picasso/shared';

export function collectPolish(): PolishMetrics {
  return {
    hasFavicon: detectFavicon(),
    hasOGTags: !!document.querySelector('meta[property="og:title"], meta[property="og:image"]'),
    hasMetaDescription: !!document.querySelector('meta[name="description"]'),
    thirdPartyScriptCount: countThirdPartyScripts(),
    usesLazyLoading: document.querySelectorAll('img[loading="lazy"], img[data-src], [data-lazy]').length > 0,
    domElementCount: document.querySelectorAll('*').length,
    hasCustomSelection: detectCustomSelection(),
    hasCustomScrollbar: detectCustomScrollbar(),
    hasLoadingStates: detectLoadingStates(),
    consoleErrors: 0, // Can't reliably detect from content script
  };
}

function detectFavicon(): boolean {
  return !!document.querySelector(
    'link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]'
  );
}

function countThirdPartyScripts(): number {
  const scripts = document.querySelectorAll('script[src]');
  const host = window.location.hostname;
  let count = 0;

  scripts.forEach(script => {
    const src = script.getAttribute('src') ?? '';
    try {
      const url = new URL(src, window.location.origin);
      if (url.hostname !== host) count++;
    } catch {
      // relative = first-party
    }
  });

  return count;
}

function detectCustomSelection(): boolean {
  try {
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          const text = rule.cssText ?? '';
          if (text.includes('::selection') || text.includes('::-moz-selection')) {
            return true;
          }
        }
      } catch { /* cross-origin */ }
    }
  } catch { /* ignore */ }
  return false;
}

function detectCustomScrollbar(): boolean {
  try {
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          const text = rule.cssText ?? '';
          if (text.includes('::-webkit-scrollbar') || text.includes('scrollbar-color') || text.includes('scrollbar-width')) {
            return true;
          }
        }
      } catch { /* cross-origin */ }
    }
  } catch { /* ignore */ }
  return false;
}

function detectLoadingStates(): boolean {
  // Look for skeleton/loading/spinner patterns
  const patterns = document.querySelectorAll(
    '[class*="skeleton"], [class*="loading"], [class*="spinner"], [class*="shimmer"], ' +
    '[class*="placeholder"], [aria-busy="true"], [class*="pulse"]'
  );
  return patterns.length > 0;
}
