import type { DesignMetrics } from '@picasso/shared';

export function collectDesignMetrics(): DesignMetrics {
  return {
    typography: collectTypography(),
    colors: collectColors(),
    layout: collectLayout(),
    spacing: collectSpacing(),
  };
}

function collectTypography() {
  const elements = document.querySelectorAll('body *');
  const fontFamilies = new Map<string, number>();
  const fontSizes: number[] = [];
  const headingSizes: { tag: string; sizes: number[] }[] = [];

  for (let i = 1; i <= 6; i++) {
    headingSizes.push({ tag: `h${i}`, sizes: [] });
  }

  elements.forEach((el) => {
    const style = window.getComputedStyle(el);
    const family = style.fontFamily.split(',')[0].trim().replace(/['"]/g, '');
    fontFamilies.set(family, (fontFamilies.get(family) ?? 0) + 1);

    const size = parseFloat(style.fontSize);
    if (size > 0) fontSizes.push(size);

    const tag = el.tagName.toLowerCase();
    if (tag.match(/^h[1-6]$/)) {
      const idx = parseInt(tag[1]) - 1;
      headingSizes[idx].sizes.push(size);
    }
  });

  const topFonts = [...fontFamilies.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([family, count]) => ({ family, count }));

  const avgFontSizePx = fontSizes.length
    ? fontSizes.reduce((a, b) => a + b, 0) / fontSizes.length
    : 16;

  const headingLevelsUsed: string[] = [];
  const headingSizeAverages = headingSizes
    .filter((h) => {
      if (h.sizes.length > 0) headingLevelsUsed.push(h.tag);
      return h.sizes.length > 0;
    })
    .map((h) => ({
      tag: h.tag,
      avgPx: h.sizes.reduce((a, b) => a + b, 0) / h.sizes.length,
    }));

  return {
    uniqueFontFamilies: fontFamilies.size,
    topFonts,
    avgFontSizePx: Math.round(avgFontSizePx * 10) / 10,
    headingSizes: headingSizeAverages,
    fontSizeDistribution: fontSizes.slice(0, 100),
    headingLevelsUsed,
  };
}

function collectColors() {
  const elements = document.querySelectorAll('body *');
  const textColors = new Map<string, number>();
  const bgColors = new Map<string, number>();

  elements.forEach((el) => {
    const style = window.getComputedStyle(el);

    const color = style.color;
    if (color && color !== 'rgba(0, 0, 0, 0)') {
      textColors.set(color, (textColors.get(color) ?? 0) + 1);
    }

    const bg = style.backgroundColor;
    if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
      bgColors.set(bg, (bgColors.get(bg) ?? 0) + 1);
    }
  });

  const topTextColors = [...textColors.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([color, count]) => ({ color, count }));

  const topBgColors = [...bgColors.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([color, count]) => ({ color, count }));

  // Extract dominant palette (top 5 unique hues)
  const primaryPalette = topTextColors
    .concat(topBgColors)
    .slice(0, 5)
    .map((c) => c.color);

  return {
    uniqueTextColors: textColors.size,
    uniqueBgColors: bgColors.size,
    topTextColors,
    topBgColors,
    primaryPalette,
  };
}

function collectLayout() {
  const sections = document.querySelectorAll('section, [role="region"], main > div, article');
  const elements = document.querySelectorAll('body *');
  let gridCount = 0;
  let flexCount = 0;
  const leftOffsets: number[] = [];

  elements.forEach((el) => {
    const style = window.getComputedStyle(el);
    if (style.display?.includes('grid')) gridCount++;
    if (style.display?.includes('flex')) flexCount++;

    const rect = el.getBoundingClientRect();
    if (rect.width > 50) leftOffsets.push(Math.round(rect.left));
  });

  // Alignment consistency: how many elements share the same left offset
  const offsetCounts = new Map<number, number>();
  leftOffsets.forEach((offset) => {
    offsetCounts.set(offset, (offsetCounts.get(offset) ?? 0) + 1);
  });
  const maxAligned = Math.max(...offsetCounts.values(), 0);
  const alignmentConsistency = leftOffsets.length > 0 ? maxAligned / leftOffsets.length : 0;

  // Average line length
  const textElements = document.querySelectorAll('p, li, span, td');
  let totalChars = 0;
  let lineCount = 0;
  textElements.forEach((el) => {
    const text = el.textContent?.trim();
    if (text && text.length > 20) {
      totalChars += text.length;
      lineCount++;
    }
  });

  return {
    estimatedSectionCount: sections.length,
    avgLineLengthChars: lineCount > 0 ? Math.round(totalChars / lineCount) : 0,
    hasGridUsage: gridCount > 0,
    hasFlexboxUsage: flexCount > 0,
    alignmentConsistency: Math.round(alignmentConsistency * 100) / 100,
  };
}

function collectSpacing() {
  const elements = document.querySelectorAll('body > *, main > *, section > *, article > *');
  const margins: number[] = [];
  const paddings: number[] = [];

  elements.forEach((el) => {
    const style = window.getComputedStyle(el);
    const mt = parseFloat(style.marginTop) || 0;
    const mb = parseFloat(style.marginBottom) || 0;
    const pt = parseFloat(style.paddingTop) || 0;
    const pb = parseFloat(style.paddingBottom) || 0;

    if (mt > 0) margins.push(Math.round(mt));
    if (mb > 0) margins.push(Math.round(mb));
    if (pt > 0) paddings.push(Math.round(pt));
    if (pb > 0) paddings.push(Math.round(pb));
  });

  // Check if values follow a consistent scale (multiples of 4 or 8)
  const allValues = [...margins, ...paddings].filter((v) => v > 0);
  const onScale = allValues.filter((v) => v % 4 === 0).length;
  const usesConsistentScale = allValues.length > 0 ? onScale / allValues.length > 0.6 : false;

  return {
    marginValues: margins.slice(0, 50),
    paddingValues: paddings.slice(0, 50),
    usesConsistentScale,
  };
}
