import type { TypographyMetrics } from '@picasso/shared';

export function collectTypography(): TypographyMetrics {
  const elements = document.querySelectorAll('body *');
  const fontFamilySet = new Set<string>();
  const fontSizeSet = new Set<number>();
  const headingFontFamilies = new Set<string>();
  const bodyFontFamilies = new Set<string>();
  const familyUsage = new Map<string, { headings: boolean; body: boolean }>();

  let bodyLineHeights: number[] = [];
  let headingLineHeights: number[] = [];
  let bodySizes: number[] = [];

  elements.forEach(el => {
    const style = window.getComputedStyle(el);
    const family = style.fontFamily.split(',')[0].trim().replace(/['"]/g, '');
    const size = parseFloat(style.fontSize);
    const lineHeight = parseFloat(style.lineHeight);
    const tag = el.tagName.toLowerCase();

    if (family) {
      fontFamilySet.add(family);
      if (!familyUsage.has(family)) familyUsage.set(family, { headings: false, body: false });
    }

    if (size > 0) fontSizeSet.add(Math.round(size * 10) / 10);

    const isHeading = /^h[1-6]$/.test(tag);
    const isBody = ['p', 'li', 'td', 'span', 'div'].includes(tag) && (el.textContent?.trim().length ?? 0) > 20;

    if (isHeading) {
      headingFontFamilies.add(family);
      if (familyUsage.has(family)) familyUsage.get(family)!.headings = true;
      if (lineHeight && size > 0) headingLineHeights.push(lineHeight / size);
    }
    if (isBody) {
      bodyFontFamilies.add(family);
      if (familyUsage.has(family)) familyUsage.get(family)!.body = true;
      if (lineHeight && size > 0) bodyLineHeights.push(lineHeight / size);
      bodySizes.push(size);
    }
  });

  const sortedSizes = [...fontSizeSet].sort((a, b) => a - b);

  // Compute scale ratios between consecutive sizes
  const scaleRatios: number[] = [];
  for (let i = 1; i < sortedSizes.length; i++) {
    if (sortedSizes[i - 1] > 0) {
      scaleRatios.push(sortedSizes[i] / sortedSizes[i - 1]);
    }
  }

  // Check for modular scale
  const idealRatios = [1.067, 1.125, 1.2, 1.25, 1.333, 1.414, 1.5, 1.618];
  const modularRatios = scaleRatios.filter(r =>
    idealRatios.some(ideal => Math.abs(r - ideal) < 0.08)
  );
  const hasModularScale = scaleRatios.length >= 3 && modularRatios.length / scaleRatios.length >= 0.6;

  // Font roles
  const fontRoles = [...familyUsage.entries()].map(([family, usage]) => ({
    family,
    usedInHeadings: usage.headings,
    usedInBody: usage.body,
  }));

  // Averages
  const bodyLineHeightRatio = bodyLineHeights.length > 0
    ? bodyLineHeights.reduce((a, b) => a + b, 0) / bodyLineHeights.length
    : 1.5;
  const headingLineHeightRatio = headingLineHeights.length > 0
    ? headingLineHeights.reduce((a, b) => a + b, 0) / headingLineHeights.length
    : 1.2;

  // Measure (chars per line)
  const avgCharsPerLine = measureLineLength();

  // Headings tracking (letter-spacing)
  const headingsHaveTracking = checkHeadingsTracking();

  // Fluid type detection
  const { usesFluidType, responsiveTypeSizeSteps } = detectFluidType();

  return {
    fontSizes: sortedSizes,
    scaleRatios,
    hasModularScale,
    uniqueFontFamilies: fontFamilySet.size,
    fontRoles,
    bodyLineHeightRatio,
    headingLineHeightRatio,
    avgCharsPerLine,
    headingsHaveTracking,
    usesFluidType,
    responsiveTypeSizeSteps,
  };
}

function measureLineLength(): number {
  const paragraphs = document.querySelectorAll('p');
  let totalChars = 0;
  let count = 0;

  paragraphs.forEach(p => {
    const text = p.textContent?.trim() ?? '';
    if (text.length < 20) return;
    const rect = p.getBoundingClientRect();
    const style = window.getComputedStyle(p);
    const fontSize = parseFloat(style.fontSize);
    if (rect.width > 0 && fontSize > 0) {
      // Estimate chars per line: width / (fontSize * 0.5) for average char width
      const charsPerLine = rect.width / (fontSize * 0.5);
      totalChars += charsPerLine;
      count++;
    }
  });

  return count > 0 ? Math.round(totalChars / count) : 0;
}

function checkHeadingsTracking(): boolean {
  const headings = document.querySelectorAll('h1, h2, h3');
  for (const h of headings) {
    const ls = window.getComputedStyle(h).letterSpacing;
    if (ls && ls !== 'normal' && ls !== '0px') return true;
  }
  return false;
}

function detectFluidType(): { usesFluidType: boolean; responsiveTypeSizeSteps: number } {
  let usesFluidType = false;
  let steps = 0;

  try {
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          const cssText = rule.cssText ?? '';
          if (cssText.includes('clamp(') && cssText.includes('font-size')) {
            usesFluidType = true;
          }
          if (cssText.includes('vw') && cssText.includes('font-size')) {
            usesFluidType = true;
          }
          if (rule instanceof CSSMediaRule) {
            const innerText = Array.from(rule.cssRules).map(r => r.cssText).join('');
            if (innerText.includes('font-size')) steps++;
          }
        }
      } catch {
        // Cross-origin
      }
    }
  } catch {
    // ignore
  }

  return { usesFluidType, responsiveTypeSizeSteps: steps };
}
