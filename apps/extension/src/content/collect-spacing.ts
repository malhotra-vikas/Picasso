import type { SpacingMetrics } from '@picasso/shared';

export function collectSpacing(): SpacingMetrics {
  const elements = document.querySelectorAll('body *');
  const spacingValues: number[] = [];
  const leftOffsets: number[] = [];
  const componentPaddings: number[] = [];
  let hasGrid = false;
  let hasFlex = false;
  let gridColumnCount = 0;
  let hasResponsiveSpacing = false;

  // Sample up to 500 elements for performance
  const sample = Array.from(elements).slice(0, 500);

  sample.forEach(el => {
    const style = window.getComputedStyle(el);
    const display = style.display ?? '';

    if (display.includes('grid')) {
      hasGrid = true;
      const cols = style.gridTemplateColumns?.split(' ').filter(c => c !== 'none' && c.length > 0).length ?? 0;
      if (cols > gridColumnCount) gridColumnCount = cols;
    }
    if (display.includes('flex')) hasFlex = true;

    // Collect spacing values
    ['marginTop', 'marginBottom', 'marginLeft', 'marginRight', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight', 'gap'].forEach(prop => {
      const val = parseFloat(style.getPropertyValue(prop.replace(/[A-Z]/g, c => '-' + c.toLowerCase())));
      if (val > 0) spacingValues.push(Math.round(val));
    });

    // Left offsets for alignment
    const rect = el.getBoundingClientRect();
    if (rect.width > 50) leftOffsets.push(Math.round(rect.left));

    // Component padding (buttons, cards, inputs)
    const tag = el.tagName.toLowerCase();
    if (tag === 'button' || el.matches('[role="button"], input, .card, [class*="card"], a.btn, a[class*="button"]')) {
      const pt = parseFloat(style.paddingTop) || 0;
      const pb = parseFloat(style.paddingBottom) || 0;
      if (pt > 0 || pb > 0) componentPaddings.push((pt + pb) / 2);
    }
  });

  // Detect base unit
  const { usesConsistentBaseUnit, detectedBaseUnit, baseUnitAdherence } = detectBaseUnit(spacingValues);

  // Section gaps
  const avgSectionGap = measureSectionGaps();

  // Alignment variance
  const alignmentVariance = calculateAlignmentVariance(leftOffsets);

  // Component padding consistency
  const componentPaddingConsistency = calculateConsistency(componentPaddings);

  // Responsive spacing detection
  try {
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          const text = rule.cssText ?? '';
          if (text.includes('rem') || text.includes('vw') || text.includes('vh') || text.includes('clamp(')) {
            if (text.includes('margin') || text.includes('padding') || text.includes('gap')) {
              hasResponsiveSpacing = true;
              break;
            }
          }
        }
        if (hasResponsiveSpacing) break;
      } catch { /* cross-origin */ }
    }
  } catch { /* ignore */ }

  return {
    spacingValues: spacingValues.slice(0, 100),
    usesConsistentBaseUnit,
    detectedBaseUnit,
    baseUnitAdherence,
    avgSectionGap,
    hasGrid,
    gridColumnCount,
    hasFlex,
    alignmentVariance,
    componentPaddingConsistency,
    usesResponsiveSpacing: hasResponsiveSpacing,
  };
}

function detectBaseUnit(values: number[]): { usesConsistentBaseUnit: boolean; detectedBaseUnit: number; baseUnitAdherence: number } {
  if (values.length === 0) return { usesConsistentBaseUnit: false, detectedBaseUnit: 4, baseUnitAdherence: 0 };

  const bases = [4, 8];
  let bestBase = 4;
  let bestAdherence = 0;

  for (const base of bases) {
    const onGrid = values.filter(v => v % base === 0).length;
    const adherence = onGrid / values.length;
    if (adherence > bestAdherence) {
      bestAdherence = adherence;
      bestBase = base;
    }
  }

  return {
    usesConsistentBaseUnit: bestAdherence >= 0.5,
    detectedBaseUnit: bestBase,
    baseUnitAdherence: Math.round(bestAdherence * 100) / 100,
  };
}

function measureSectionGaps(): number {
  const sections = document.querySelectorAll('section, [role="region"], main > div, article');
  if (sections.length < 2) return 48; // default

  const gaps: number[] = [];
  const arr = Array.from(sections);
  for (let i = 1; i < arr.length; i++) {
    const prevBottom = arr[i - 1].getBoundingClientRect().bottom;
    const currTop = arr[i].getBoundingClientRect().top;
    const gap = currTop - prevBottom;
    if (gap > 0) gaps.push(gap);
  }

  return gaps.length > 0 ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 48;
}

function calculateAlignmentVariance(offsets: number[]): number {
  if (offsets.length < 2) return 0;
  const mean = offsets.reduce((a, b) => a + b, 0) / offsets.length;
  const variance = offsets.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / offsets.length;
  return Math.round(Math.sqrt(variance) * 10) / 10;
}

function calculateConsistency(values: number[]): number {
  if (values.length < 2) return 1;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  if (mean === 0) return 1;
  const cv = Math.sqrt(values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length) / mean;
  return Math.max(0, Math.min(1, 1 - cv));
}
