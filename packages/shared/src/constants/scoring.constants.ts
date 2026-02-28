/**
 * 10 Criteria · 57 Sub-Signals · Weighted Scoring
 * Based on the Website Visual Rating AI Scoring System document.
 *
 * Scoring: Each sub-signal scored 0-10, weighted average per criterion.
 * Final score = average of all 10 criterion scores.
 * 9.0+ = World-Class, 8.0-8.9 = Excellent, 7.0-7.9 = Good, 6.0-6.9 = Decent, <6 = Needs Work
 */

export const CRITERIA = [
  'visualHierarchy',
  'typography',
  'colorSystem',
  'spacingLayout',
  'consistency',
  'motionInteraction',
  'imageryArtDirection',
  'originalityCreativeDirection',
  'responsivenessAdaptability',
  'overallPolish',
] as const;

export type Criterion = (typeof CRITERIA)[number];

export const CRITERION_LABELS: Record<Criterion, string> = {
  visualHierarchy: 'Visual Hierarchy',
  typography: 'Typography',
  colorSystem: 'Color System',
  spacingLayout: 'Spacing & Layout',
  consistency: 'Consistency',
  motionInteraction: 'Motion & Interaction',
  imageryArtDirection: 'Imagery & Art Direction',
  originalityCreativeDirection: 'Originality & Creative Direction',
  responsivenessAdaptability: 'Responsiveness & Adaptability',
  overallPolish: 'Overall Polish',
};

// --- Sub-signal definitions per criterion with weights ---

export interface SubSignalDef {
  key: string;
  label: string;
  weight: number;
  benchmark: string;
}

export const VISUAL_HIERARCHY_SIGNALS: SubSignalDef[] = [
  { key: 'singleDominantElement', label: 'Single Dominant Element Per Section', weight: 0.20, benchmark: 'Only one focal point per viewport; no competing CTAs or headings at equal weight' },
  { key: 'typographicScaleDiff', label: 'Typographic Scale Differentiation', weight: 0.20, benchmark: 'At least 3-4 clearly distinct size levels with intentional contrast ratios between them' },
  { key: 'scannableReadingPattern', label: 'Scannable Reading Pattern', weight: 0.20, benchmark: 'Layout follows Z-pattern or F-pattern; eye-tracking heatmap would show predictable flow' },
  { key: 'ctaProminence', label: 'CTA Prominence', weight: 0.20, benchmark: 'Primary CTA has highest contrast + size in its section; secondary actions are visually subordinate' },
  { key: 'contentGrouping', label: 'Content Grouping', weight: 0.20, benchmark: 'Related items are visually grouped via proximity, borders, or background; unrelated items are clearly separated' },
];

export const TYPOGRAPHY_SIGNALS: SubSignalDef[] = [
  { key: 'modularTypeScale', label: 'Modular Type Scale', weight: 0.20, benchmark: 'Consistent ratio (1.25 or 1.333) between sizes; no arbitrary font sizes' },
  { key: 'fontPairingLogic', label: 'Font Pairing Logic', weight: 0.15, benchmark: 'Max 2-3 families with clear roles (display, body, accent); pairings create contrast without conflict' },
  { key: 'lineHeightLeading', label: 'Line-Height / Leading', weight: 0.20, benchmark: 'Body text 1.4-1.6x; headings 1.1-1.3x; never cramped or excessively loose' },
  { key: 'measure', label: 'Measure (Line Length)', weight: 0.20, benchmark: '45-75 characters per line for body text; no overly wide or narrow columns' },
  { key: 'kerningTracking', label: 'Kerning & Tracking', weight: 0.10, benchmark: 'Headlines have adjusted tracking; no awkward letter spacing at large sizes' },
  { key: 'responsiveTypeScaling', label: 'Responsive Type Scaling', weight: 0.15, benchmark: 'Font sizes adapt smoothly across breakpoints (fluid type or well-defined steps)' },
];

export const COLOR_SYSTEM_SIGNALS: SubSignalDef[] = [
  { key: 'definedPaletteStructure', label: 'Defined Palette Structure', weight: 0.20, benchmark: '1 primary, 1-2 secondary, 1 accent, full neutral scale; no rogue colors' },
  { key: 'wcagContrastCompliance', label: 'WCAG Contrast Compliance', weight: 0.25, benchmark: 'AA minimum (4.5:1 text, 3:1 large text/UI); AAA preferred for body copy' },
  { key: 'colorAsHierarchyTool', label: 'Color as Hierarchy Tool', weight: 0.20, benchmark: 'Color encodes meaning (primary actions, status indicators, emphasis) not just decoration' },
  { key: 'emotionalCoherence', label: 'Emotional Coherence', weight: 0.15, benchmark: 'Palette reinforces brand personality; warm/cool/neutral aligns with messaging' },
  { key: 'darkLightModeHandling', label: 'Dark/Light Mode Handling', weight: 0.10, benchmark: 'If applicable, colors translate intentionally to alternate modes; not just inverted' },
  { key: 'semanticColorTokens', label: 'Semantic Color Tokens', weight: 0.10, benchmark: 'Colors are named by function (--color-danger, --color-surface) not appearance' },
];

export const SPACING_LAYOUT_SIGNALS: SubSignalDef[] = [
  { key: 'spacingScaleSystem', label: 'Spacing Scale System', weight: 0.25, benchmark: 'Based on a consistent base unit (4px or 8px grid); no arbitrary pixel values' },
  { key: 'sectionBreathingRoom', label: 'Section Breathing Room', weight: 0.20, benchmark: 'Generous, consistent vertical space between sections; content density feels comfortable' },
  { key: 'gridCoherence', label: 'Grid Coherence', weight: 0.20, benchmark: 'Visible underlying grid (12-col or similar); elements align to predictable columns' },
  { key: 'componentInternalPadding', label: 'Component Internal Padding', weight: 0.15, benchmark: 'Padding inside cards, buttons, inputs is proportional and uniform across the site' },
  { key: 'alignmentPrecision', label: 'Alignment Precision', weight: 0.10, benchmark: 'All text, images, and components snap to grid; no sub-pixel misalignments' },
  { key: 'responsiveSpacingAdaptation', label: 'Responsive Spacing Adaptation', weight: 0.10, benchmark: 'Spacing scales proportionally on smaller screens; no desktop-sized gaps on mobile' },
];

export const CONSISTENCY_SIGNALS: SubSignalDef[] = [
  { key: 'componentUniformity', label: 'Component Uniformity', weight: 0.25, benchmark: 'Buttons, cards, inputs, modals use identical styles everywhere; no one-off variants' },
  { key: 'interactionPatternReuse', label: 'Interaction Pattern Reuse', weight: 0.20, benchmark: 'Hover states, click behaviors, transitions follow the same logic across all elements' },
  { key: 'visualTokenConsistency', label: 'Visual Token Consistency', weight: 0.20, benchmark: 'Border-radius, shadow depths, opacity levels, and decorative styles are uniform' },
  { key: 'navigationPredictability', label: 'Navigation Predictability', weight: 0.15, benchmark: 'Nav structure, breadcrumbs, and wayfinding follow the same pattern on every page' },
  { key: 'contentTemplateAdherence', label: 'Content Template Adherence', weight: 0.10, benchmark: 'Similar page types use the same layout structure' },
  { key: 'designSystemEvidence', label: 'Design System Evidence', weight: 0.10, benchmark: 'Site appears built from a component library; no visual debt or legacy inconsistencies' },
];

export const MOTION_INTERACTION_SIGNALS: SubSignalDef[] = [
  { key: 'purposeDrivenAnimation', label: 'Purpose-Driven Animation', weight: 0.25, benchmark: 'Every animation serves a function: feedback, orientation, continuity, or delight; none are gratuitous' },
  { key: 'timingDuration', label: 'Timing & Duration', weight: 0.20, benchmark: 'Micro-interactions 200-500ms; page transitions 300-800ms; nothing feels sluggish or jarring' },
  { key: 'easingCurves', label: 'Easing Curves', weight: 0.15, benchmark: 'Natural easing (ease-out for entrances, ease-in-out for movement); no linear or robotic motion' },
  { key: 'hoverFocusStates', label: 'Hover & Focus States', weight: 0.20, benchmark: 'Every interactive element has a visible hover/focus state; no dead-feeling buttons or links' },
  { key: 'scrollBasedInteraction', label: 'Scroll-Based Interaction', weight: 0.10, benchmark: 'Parallax, reveals, or sticky elements are smooth and purposeful; not overused' },
  { key: 'reducedMotionRespect', label: 'Reduced Motion Respect', weight: 0.10, benchmark: 'Prefers-reduced-motion media query is honored; essential info is never animation-gated' },
];

export const IMAGERY_ART_DIRECTION_SIGNALS: SubSignalDef[] = [
  { key: 'cohesiveVisualStyle', label: 'Cohesive Visual Style', weight: 0.25, benchmark: 'All images share consistent color grading, composition approach, and mood' },
  { key: 'noGenericStockImagery', label: 'No Generic Stock Imagery', weight: 0.20, benchmark: 'Photos are custom, curated, or heavily edited; no unmodified stock photos recognizable as such' },
  { key: 'messageReinforcement', label: 'Message Reinforcement', weight: 0.20, benchmark: 'Every visual supports the narrative; no decorative images that add nothing to comprehension' },
  { key: 'technicalQuality', label: 'Technical Quality', weight: 0.15, benchmark: 'Correct resolution for viewport; no pixelation, stretching, or compression artifacts' },
  { key: 'altTextAccessibility', label: 'Alt Text & Accessibility', weight: 0.10, benchmark: 'All meaningful images have descriptive alt text; decorative images are marked as such' },
  { key: 'illustrationSystem', label: 'Illustration System', weight: 0.10, benchmark: 'Custom illustrations follow a unified style guide (line weight, palette, character design)' },
];

export const ORIGINALITY_SIGNALS: SubSignalDef[] = [
  { key: 'signatureDesignElements', label: 'Signature Design Elements', weight: 0.25, benchmark: 'At least 1-2 unique visual motifs, patterns, or treatments that are ownable' },
  { key: 'templateIndependence', label: 'Template Independence', weight: 0.20, benchmark: 'No recognizable template, theme, or boilerplate visible; custom-built feeling' },
  { key: 'intentionalConventionBreaking', label: 'Intentional Convention-Breaking', weight: 0.20, benchmark: 'Layout or interaction breaks expectations on purpose (not by accident) to create impact' },
  { key: 'brandPersonalityInDesign', label: 'Brand Personality in Design', weight: 0.20, benchmark: 'Visual decisions clearly reflect the brand voice; you can feel the personality' },
  { key: 'trendAwareness', label: 'Trend Awareness Without Dependence', weight: 0.15, benchmark: 'Design is current but not trend-chasing; it will age well beyond this year' },
];

export const RESPONSIVENESS_SIGNALS: SubSignalDef[] = [
  { key: 'mobileFirstThinking', label: 'Mobile-First Design Thinking', weight: 0.25, benchmark: 'Mobile layout has its own design decisions; not just stacked desktop columns' },
  { key: 'typographyAdaptation', label: 'Typography Adaptation', weight: 0.20, benchmark: 'Font sizes, line heights, and spacing scale appropriately; fluid type or defined breakpoints' },
  { key: 'touchTargetCompliance', label: 'Touch Target Compliance', weight: 0.20, benchmark: 'All interactive elements are minimum 44x44px on mobile; adequate spacing between targets' },
  { key: 'navigationAdaptation', label: 'Navigation Adaptation', weight: 0.15, benchmark: 'Mobile nav is purpose-built; considers thumb zones and reachability' },
  { key: 'imageOptimization', label: 'Image Optimization', weight: 0.10, benchmark: 'Responsive images (srcset or picture element); no oversized desktop images on mobile' },
  { key: 'breakpointQuality', label: 'Breakpoint Quality', weight: 0.10, benchmark: 'No awkward in-between states; every width from 320px to 2560px+ looks intentional' },
];

export const OVERALL_POLISH_SIGNALS: SubSignalDef[] = [
  { key: 'zeroVisualInconsistencies', label: 'Zero Visual Inconsistencies', weight: 0.20, benchmark: 'No misalignment, spacing errors, color deviations, or style breaks anywhere' },
  { key: 'edgeCaseHandling', label: 'Edge-Case Handling', weight: 0.20, benchmark: 'Empty states, loading states, error states, and long content are all designed; not default' },
  { key: 'metaSocialDetails', label: 'Meta & Social Details', weight: 0.15, benchmark: 'Favicon, OG images, meta descriptions, and social cards are polished and on-brand' },
  { key: 'performanceVisualBalance', label: 'Performance-Visual Balance', weight: 0.15, benchmark: 'High visual quality without sacrificing load times; lazy loading, optimized assets' },
  { key: 'crossBrowserConsistency', label: 'Cross-Browser Consistency', weight: 0.15, benchmark: 'Looks and behaves identically on Chrome, Safari, Firefox, Edge' },
  { key: 'microDetailCraft', label: 'Micro-Detail Craft', weight: 0.15, benchmark: 'Selection colors, scrollbar styling, cursor states, 404 page — every detail is considered' },
];

/** All criterion signal definitions keyed by criterion */
export const CRITERION_SIGNALS: Record<Criterion, SubSignalDef[]> = {
  visualHierarchy: VISUAL_HIERARCHY_SIGNALS,
  typography: TYPOGRAPHY_SIGNALS,
  colorSystem: COLOR_SYSTEM_SIGNALS,
  spacingLayout: SPACING_LAYOUT_SIGNALS,
  consistency: CONSISTENCY_SIGNALS,
  motionInteraction: MOTION_INTERACTION_SIGNALS,
  imageryArtDirection: IMAGERY_ART_DIRECTION_SIGNALS,
  originalityCreativeDirection: ORIGINALITY_SIGNALS,
  responsivenessAdaptability: RESPONSIVENESS_SIGNALS,
  overallPolish: OVERALL_POLISH_SIGNALS,
};

/** AI anchor score max deviation */
export const AI_ANCHOR_MAX_DEVIATION = 2;

export const SCORE_MIN = 0;
export const SCORE_MAX = 10;

/** Score thresholds */
export const SCORE_THRESHOLDS = {
  WORLD_CLASS: 9.0,
  EXCELLENT: 8.0,
  GOOD: 7.0,
  DECENT: 6.0,
  AVERAGE: 5.0,
} as const;

export function getScoreRating(score: number): string {
  if (score >= SCORE_THRESHOLDS.WORLD_CLASS) return 'World-Class (10/10)';
  if (score >= SCORE_THRESHOLDS.EXCELLENT) return 'Excellent';
  if (score >= SCORE_THRESHOLDS.GOOD) return 'Good';
  if (score >= SCORE_THRESHOLDS.DECENT) return 'Decent';
  if (score >= SCORE_THRESHOLDS.AVERAGE) return 'Average';
  return 'Needs Work';
}
