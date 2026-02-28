import type { ColorMetrics } from '@picasso/shared';

export function collectColor(): ColorMetrics {
  const elements = document.querySelectorAll('body *');
  const allColors = new Set<string>();
  const textBgPairs: { text: string; bg: string; isLargeText: boolean }[] = [];

  elements.forEach(el => {
    const style = window.getComputedStyle(el);
    const color = style.color;
    const bg = style.backgroundColor;

    if (color && color !== 'rgba(0, 0, 0, 0)') allColors.add(color);
    if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') allColors.add(bg);

    // Collect text/bg pairs for contrast checking
    const hasText = (el.textContent?.trim().length ?? 0) > 0;
    if (hasText && color && bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
      const fontSize = parseFloat(style.fontSize);
      const fontWeight = parseInt(style.fontWeight) || 400;
      const isLargeText = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
      textBgPairs.push({ text: color, bg, isLargeText });
    }
  });

  // Calculate contrast ratios (sample up to 50 pairs)
  const sampledPairs = textBgPairs.slice(0, 50);
  const contrastRatios = sampledPairs.map(pair => {
    const ratio = getContrastRatio(parseColor(pair.text), parseColor(pair.bg));
    const aaThreshold = pair.isLargeText ? 3 : 4.5;
    const aaaThreshold = pair.isLargeText ? 4.5 : 7;
    return {
      ratio: Math.round(ratio * 100) / 100,
      isLargeText: pair.isLargeText,
      passes_AA: ratio >= aaThreshold,
      passes_AAA: ratio >= aaaThreshold,
    };
  });

  const wcagAAPassRate = contrastRatios.length > 0
    ? contrastRatios.filter(c => c.passes_AA).length / contrastRatios.length
    : 1;

  // Palette analysis
  const colorArray = [...allColors];
  const { paletteColors, rogueColorCount, hasStructuredPalette } = analyzePalette(colorArray);

  // Check if color is used for hierarchy (different colors for different elements)
  const colorUsedForHierarchy = detectColorHierarchy();

  // Dark mode detection
  const hasDarkMode = detectDarkMode();

  // Semantic tokens
  const { semanticTokenCount, totalCSSCustomProperties } = analyzeColorTokens();

  return {
    totalUniqueColors: allColors.size,
    paletteColors,
    hasStructuredPalette,
    rogueColorCount,
    contrastRatios,
    wcagAAPassRate,
    colorUsedForHierarchy,
    hasDarkMode,
    semanticTokenCount,
    totalCSSCustomProperties,
  };
}

function parseColor(color: string): { r: number; g: number; b: number } {
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (match) return { r: +match[1], g: +match[2], b: +match[3] };
  return { r: 0, g: 0, b: 0 };
}

function luminance(rgb: { r: number; g: number; b: number }): number {
  const [rs, gs, bs] = [rgb.r / 255, rgb.g / 255, rgb.b / 255].map(c =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function getContrastRatio(c1: { r: number; g: number; b: number }, c2: { r: number; g: number; b: number }): number {
  const l1 = luminance(c1);
  const l2 = luminance(c2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function analyzePalette(colors: string[]): { paletteColors: string[]; rogueColorCount: number; hasStructuredPalette: boolean } {
  // Group similar colors by hue buckets
  const hueGroups = new Map<number, string[]>();
  colors.forEach(color => {
    const rgb = parseColor(color);
    const hue = getHueBucket(rgb);
    if (!hueGroups.has(hue)) hueGroups.set(hue, []);
    hueGroups.get(hue)!.push(color);
  });

  const sortedGroups = [...hueGroups.entries()].sort((a, b) => b[1].length - a[1].length);
  const mainGroups = sortedGroups.slice(0, 5);
  const mainColors = new Set(mainGroups.flatMap(g => g[1]));
  const rogueColorCount = colors.filter(c => !mainColors.has(c)).length;
  const paletteColors = mainGroups.map(g => g[1][0]);
  const hasStructuredPalette = mainGroups.length >= 2 && mainGroups.length <= 6 && rogueColorCount <= colors.length * 0.2;

  return { paletteColors, rogueColorCount, hasStructuredPalette };
}

function getHueBucket(rgb: { r: number; g: number; b: number }): number {
  const r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  if (max - min < 0.1) return -1; // Neutral / gray
  let h = 0;
  const d = max - min;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return Math.round(h * 12); // 12 hue buckets
}

function detectColorHierarchy(): boolean {
  const h1Color = getComputedColorOf('h1');
  const pColor = getComputedColorOf('p');
  const btnColor = getComputedBgOf('button, a[href]');
  // If headings, body, and buttons use different colors → hierarchy
  return (h1Color !== pColor) || (btnColor !== '' && btnColor !== pColor);
}

function getComputedColorOf(selector: string): string {
  const el = document.querySelector(selector);
  return el ? window.getComputedStyle(el).color : '';
}

function getComputedBgOf(selector: string): string {
  const el = document.querySelector(selector);
  if (!el) return '';
  const bg = window.getComputedStyle(el).backgroundColor;
  return bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent' ? bg : '';
}

function detectDarkMode(): boolean {
  try {
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          if (rule instanceof CSSMediaRule) {
            if (rule.conditionText?.includes('prefers-color-scheme')) return true;
          }
          // Also check for dark class/attribute based themes
          const cssText = rule.cssText ?? '';
          if (cssText.includes('.dark') || cssText.includes('[data-theme="dark"]') || cssText.includes('[data-mode="dark"]')) {
            return true;
          }
        }
      } catch { /* cross-origin */ }
    }
  } catch { /* ignore */ }
  return false;
}

function analyzeColorTokens(): { semanticTokenCount: number; totalCSSCustomProperties: number } {
  let total = 0;
  let semantic = 0;
  const semanticPatterns = /--(?:color|bg|text|border|surface|accent|primary|secondary|danger|warning|success|error|info|muted|foreground|background)/i;

  try {
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          const text = rule.cssText ?? '';
          const props = text.match(/--[\w-]+/g);
          if (props) {
            total += props.length;
            semantic += props.filter(p => semanticPatterns.test(p)).length;
          }
        }
      } catch { /* cross-origin */ }
    }
  } catch { /* ignore */ }

  return { semanticTokenCount: semantic, totalCSSCustomProperties: total };
}
