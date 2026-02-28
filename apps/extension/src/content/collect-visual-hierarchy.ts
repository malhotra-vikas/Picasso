import type { VisualHierarchyMetrics } from '@picasso/shared';

export function collectVisualHierarchy(): VisualHierarchyMetrics {
  const sections = getSections();
  const focalPointsPerSection = sections.map(countFocalPoints);
  const { distinctSizeLevels, headingSizeRatios } = analyzeTypographicScale();
  const hasStructuredLayout = detectStructuredLayout();
  const ctaElements = collectCTAElements(sections);
  const { groupedSections, totalSections } = analyzeContentGrouping(sections);

  return {
    focalPointsPerSection,
    distinctSizeLevels,
    headingSizeRatios,
    hasStructuredLayout,
    ctaElements,
    groupedSections,
    totalSections,
  };
}

function getSections(): Element[] {
  const candidates = document.querySelectorAll('section, [role="region"], main > div, article, .section, header, footer');
  if (candidates.length >= 2) return Array.from(candidates);
  // Fallback: use direct children of body/main
  const main = document.querySelector('main') ?? document.body;
  return Array.from(main.children).filter(el => {
    const rect = el.getBoundingClientRect();
    return rect.height > 50 && rect.width > 100;
  });
}

function countFocalPoints(section: Element): number {
  let focal = 0;
  // Large headings
  const headings = section.querySelectorAll('h1, h2');
  focal += headings.length;
  // Large buttons / CTAs
  const buttons = section.querySelectorAll('a, button, [role="button"]');
  buttons.forEach(btn => {
    const style = window.getComputedStyle(btn);
    const fontSize = parseFloat(style.fontSize);
    const bg = style.backgroundColor;
    if (fontSize >= 16 && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
      focal++;
    }
  });
  // Large images
  const images = section.querySelectorAll('img');
  images.forEach(img => {
    const rect = img.getBoundingClientRect();
    if (rect.width > 300 && rect.height > 200) focal++;
  });
  return Math.max(focal, 0);
}

function analyzeTypographicScale(): { distinctSizeLevels: number; headingSizeRatios: number[] } {
  const sizeSet = new Set<number>();
  const headingSizes: Map<string, number[]> = new Map();

  document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, li').forEach(el => {
    const size = parseFloat(window.getComputedStyle(el).fontSize);
    if (size > 0) sizeSet.add(Math.round(size));
    const tag = el.tagName.toLowerCase();
    if (/^h[1-6]$/.test(tag)) {
      if (!headingSizes.has(tag)) headingSizes.set(tag, []);
      headingSizes.get(tag)!.push(size);
    }
  });

  // Distinct levels: group sizes within 2px
  const sortedSizes = [...sizeSet].sort((a, b) => b - a);
  const levels: number[] = [];
  for (const size of sortedSizes) {
    if (levels.length === 0 || Math.abs(size - levels[levels.length - 1]) > 2) {
      levels.push(size);
    }
  }

  // Heading ratios
  const avgHeadingSizes: number[] = [];
  for (let i = 1; i <= 6; i++) {
    const sizes = headingSizes.get(`h${i}`);
    if (sizes && sizes.length > 0) {
      avgHeadingSizes.push(sizes.reduce((a, b) => a + b, 0) / sizes.length);
    }
  }
  const ratios: number[] = [];
  for (let i = 0; i < avgHeadingSizes.length - 1; i++) {
    if (avgHeadingSizes[i + 1] > 0) {
      ratios.push(avgHeadingSizes[i] / avgHeadingSizes[i + 1]);
    }
  }

  return { distinctSizeLevels: levels.length, headingSizeRatios: ratios };
}

function detectStructuredLayout(): boolean {
  const body = document.body;
  const style = window.getComputedStyle(body);
  if (style.display?.includes('grid') || style.display?.includes('flex')) return true;

  const main = document.querySelector('main');
  if (main) {
    const ms = window.getComputedStyle(main);
    if (ms.display?.includes('grid') || ms.display?.includes('flex')) return true;
  }

  // Check if sections are laid out in a predictable column pattern
  const sections = document.querySelectorAll('section, main > div');
  if (sections.length >= 3) return true;

  return false;
}

const CTA_PATTERNS = /\b(get started|sign up|signup|subscribe|buy now|try free|start free|join|register|download|learn more|contact us|book a demo|request demo|add to cart|shop now|order now|claim|activate)\b/i;

function collectCTAElements(sections: Element[]): VisualHierarchyMetrics['ctaElements'] {
  const ctas: VisualHierarchyMetrics['ctaElements'] = [];

  sections.forEach((section, idx) => {
    const buttons = section.querySelectorAll('a, button, [role="button"], input[type="submit"]');
    buttons.forEach(btn => {
      const text = (btn.textContent?.trim() ?? '').substring(0, 100);
      if (!text || (!CTA_PATTERNS.test(text) && btn.tagName !== 'BUTTON')) return;

      const style = window.getComputedStyle(btn);
      const fontSize = parseFloat(style.fontSize);
      const bg = style.backgroundColor;
      const hasContrastBg = bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent';

      ctas.push({ text, fontSize, hasContrastBg, sectionIndex: idx });
    });
  });

  return ctas;
}

function analyzeContentGrouping(sections: Element[]): { groupedSections: number; totalSections: number } {
  let grouped = 0;
  sections.forEach(section => {
    const style = window.getComputedStyle(section);
    const hasBg = style.backgroundColor !== 'rgba(0, 0, 0, 0)' && style.backgroundColor !== 'transparent';
    const hasBorder = style.border !== 'none' && parseFloat(style.borderWidth) > 0;
    const hasPadding = parseFloat(style.padding) > 10 || parseFloat(style.paddingTop) > 10;
    if (hasBg || hasBorder || hasPadding) grouped++;
  });
  return { groupedSections: grouped, totalSections: sections.length };
}
