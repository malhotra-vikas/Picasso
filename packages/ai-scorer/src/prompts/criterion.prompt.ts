import type { AnchorScores, PageMetrics, Criterion } from '@picasso/shared';
import { CRITERION_LABELS, CRITERION_SIGNALS } from '@picasso/shared';
import { SCORING_INSTRUCTIONS, JSON_FORMAT_REMINDER } from './shared.prompt.js';

export function buildCriterionPrompt(
  criterion: Criterion,
  anchors: Record<string, number>,
  metrics: PageMetrics
): string {
  const label = CRITERION_LABELS[criterion];
  const signals = CRITERION_SIGNALS[criterion];

  const subScoreSchema = signals.map(s =>
    `    "${s.key}": { "score": <number>, "justification": "<string>" }`
  ).join(',\n');

  const metricsSnippet = buildMetricsSnippet(criterion, metrics);

  return `You are evaluating the "${label}" criterion of a website's visual design quality.

You are provided with:
1. A screenshot of the current viewport
2. DOM/CSS metrics extracted from the page
3. Preliminary anchor scores derived from algorithmic analysis

Your job is to REFINE the anchor scores based on visual context the screenshot reveals that raw metrics cannot capture.

${SCORING_INSTRUCTIONS}

Sub-signals to evaluate (with benchmarks):
${signals.map(s => `- ${s.label} (${Math.round(s.weight * 100)}%): ${s.benchmark}`).join('\n')}

Anchor scores:
${JSON.stringify(anchors, null, 2)}

${metricsSnippet}

Respond with this exact JSON structure:
{
  "subScores": {
${subScoreSchema}
  },
  "overallImpression": "<1-2 sentence summary of this criterion>",
  "strengths": ["<strength 1>", "<strength 2>"],
  "improvements": ["<improvement 1>", "<improvement 2>"]
}

${JSON_FORMAT_REMINDER}`;
}

function buildMetricsSnippet(criterion: Criterion, m: PageMetrics): string {
  switch (criterion) {
    case 'visualHierarchy':
      return `Page metrics:
- Sections: ${m.visualHierarchy.totalSections}
- CTAs: ${m.visualHierarchy.ctaElements.length}
- Distinct size levels: ${m.visualHierarchy.distinctSizeLevels}
- Grouped sections: ${m.visualHierarchy.groupedSections}/${m.visualHierarchy.totalSections}`;

    case 'typography':
      return `Page metrics:
- Font families: ${m.typography.uniqueFontFamilies}
- Font sizes: ${m.typography.fontSizes.length} unique
- Body line-height ratio: ${m.typography.bodyLineHeightRatio.toFixed(2)}
- Avg chars/line: ${m.typography.avgCharsPerLine}
- Fluid type: ${m.typography.usesFluidType}`;

    case 'colorSystem':
      return `Page metrics:
- Unique colors: ${m.color.totalUniqueColors}
- WCAG AA pass rate: ${Math.round(m.color.wcagAAPassRate * 100)}%
- Structured palette: ${m.color.hasStructuredPalette}
- Rogue colors: ${m.color.rogueColorCount}
- Dark mode: ${m.color.hasDarkMode}`;

    case 'spacingLayout':
      return `Page metrics:
- Base unit: ${m.spacing.detectedBaseUnit}px (${Math.round(m.spacing.baseUnitAdherence * 100)}% adherence)
- Avg section gap: ${Math.round(m.spacing.avgSectionGap)}px
- Grid: ${m.spacing.hasGrid} (${m.spacing.gridColumnCount} cols)
- Alignment variance: ${m.spacing.alignmentVariance.toFixed(1)}px`;

    case 'consistency':
      return `Page metrics:
- Button styles: ${m.consistency.uniqueButtonStyles}
- Card styles: ${m.consistency.uniqueCardStyles}
- Input styles: ${m.consistency.uniqueInputStyles}
- Border-radii: ${m.consistency.uniqueBorderRadii}
- CSS custom props: ${m.consistency.cssCustomPropertyCount}
- Design system: ${m.consistency.hasDesignSystem}`;

    case 'motionInteraction':
      return `Page metrics:
- Animations: ${m.motion.cssAnimationCount}
- Transitions: ${m.motion.cssTransitionCount}
- Hover/focus coverage: ${Math.round(m.motion.hoverFocusCoverage * 100)}%
- Natural easing: ${m.motion.usesNaturalEasing}
- Reduced motion respected: ${m.motion.respectsReducedMotion}`;

    case 'imageryArtDirection':
      return `Page metrics:
- Total images: ${m.imagery.totalImages}
- With alt: ${m.imagery.imagesWithAlt}
- Low quality: ${m.imagery.lowQualityImageCount}
- SVGs: ${m.imagery.svgCount} (${m.imagery.inlineSVGCount} inline)
- Videos: ${m.imagery.videoCount}`;

    case 'originalityCreativeDirection':
      return `Page metrics:
- CSS custom properties: ${m.consistency.cssCustomPropertyCount}
- Inline SVGs: ${m.imagery.inlineSVGCount}
- Custom selection: ${m.polish.hasCustomSelection}
- Custom scrollbar: ${m.polish.hasCustomScrollbar}
- Design system detected: ${m.consistency.hasDesignSystem}`;

    case 'responsivenessAdaptability':
      return `Page metrics:
- Viewport meta: ${m.responsiveness.hasViewportMeta}
- Media queries: ${m.responsiveness.mediaQueryCount}
- Small touch targets: ${m.responsiveness.smallTouchTargets}/${m.responsiveness.totalTouchTargets}
- Mobile nav: ${m.responsiveness.hasMobileNav}
- Responsive images: ${m.responsiveness.usesResponsiveImages}`;

    case 'overallPolish':
      return `Page metrics:
- Favicon: ${m.polish.hasFavicon}
- OG tags: ${m.polish.hasOGTags}
- Meta description: ${m.polish.hasMetaDescription}
- DOM elements: ${m.polish.domElementCount}
- Lazy loading: ${m.polish.usesLazyLoading}
- Loading states: ${m.polish.hasLoadingStates}`;

    default:
      return '';
  }
}
