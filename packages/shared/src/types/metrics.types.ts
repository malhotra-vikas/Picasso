export interface Viewport {
  width: number;
  height: number;
  devicePixelRatio: number;
}

// --- Visual Hierarchy Metrics ---
export interface VisualHierarchyMetrics {
  /** Number of prominent elements (large headings, hero CTAs) per visible section */
  focalPointsPerSection: number[];
  /** Number of distinct typographic size levels used */
  distinctSizeLevels: number;
  /** Ratios between consecutive heading sizes (e.g., h1/h2, h2/h3) */
  headingSizeRatios: number[];
  /** Whether layout follows a structured column/row pattern */
  hasStructuredLayout: boolean;
  /** CTA elements found with their visual prominence data */
  ctaElements: { text: string; fontSize: number; hasContrastBg: boolean; sectionIndex: number }[];
  /** Sections and whether they use grouping (borders, backgrounds, proximity) */
  groupedSections: number;
  totalSections: number;
}

// --- Typography Metrics ---
export interface TypographyMetrics {
  /** All font sizes used on the page, sorted */
  fontSizes: number[];
  /** Computed scale ratios between consecutive sizes */
  scaleRatios: number[];
  /** Whether scale follows a modular ratio (1.125-1.5 range) */
  hasModularScale: boolean;
  /** Number of unique font families */
  uniqueFontFamilies: number;
  /** Font families with their roles (heading vs body) */
  fontRoles: { family: string; usedInHeadings: boolean; usedInBody: boolean }[];
  /** Body text line-height as a ratio of font size */
  bodyLineHeightRatio: number;
  /** Heading line-height as a ratio of font size */
  headingLineHeightRatio: number;
  /** Average characters per line in body text */
  avgCharsPerLine: number;
  /** Whether letter-spacing is applied to headings */
  headingsHaveTracking: boolean;
  /** Whether font sizes use clamp(), vw, or responsive techniques */
  usesFluidType: boolean;
  /** Number of breakpoint-based font size changes detected */
  responsiveTypeSizeSteps: number;
}

// --- Color System Metrics ---
export interface ColorMetrics {
  /** Total unique colors used (text, bg, border) */
  totalUniqueColors: number;
  /** Extracted palette grouped: primary, secondary, accent, neutral */
  paletteColors: string[];
  /** Whether palette can be grouped into structured roles */
  hasStructuredPalette: boolean;
  /** Number of "rogue" colors outside the main palette */
  rogueColorCount: number;
  /** Contrast ratios for text/bg combinations */
  contrastRatios: { ratio: number; isLargeText: boolean; passes_AA: boolean; passes_AAA: boolean }[];
  /** % of text elements meeting WCAG AA */
  wcagAAPassRate: number;
  /** Whether color is used to distinguish actions/states (not just decoration) */
  colorUsedForHierarchy: boolean;
  /** Whether dark mode styles exist */
  hasDarkMode: boolean;
  /** Whether CSS custom properties use semantic naming */
  semanticTokenCount: number;
  /** Total CSS custom properties found */
  totalCSSCustomProperties: number;
}

// --- Spacing & Layout Metrics ---
export interface SpacingMetrics {
  /** All spacing values (margin, padding, gap) used */
  spacingValues: number[];
  /** Whether values follow a consistent base unit (4px or 8px) */
  usesConsistentBaseUnit: boolean;
  /** Detected base unit (4 or 8 typically) */
  detectedBaseUnit: number;
  /** % of spacing values that are multiples of the base unit */
  baseUnitAdherence: number;
  /** Average vertical gap between major sections */
  avgSectionGap: number;
  /** Whether CSS grid is used */
  hasGrid: boolean;
  /** Grid column count if detected */
  gridColumnCount: number;
  /** Whether flexbox is used */
  hasFlex: boolean;
  /** Standard deviation of left-edge alignment (lower = more aligned) */
  alignmentVariance: number;
  /** Whether component internal padding is consistent (buttons, cards, inputs) */
  componentPaddingConsistency: number; // 0-1 ratio
  /** Whether spacing uses viewport-relative or responsive units */
  usesResponsiveSpacing: boolean;
}

// --- Consistency Metrics ---
export interface ConsistencyMetrics {
  /** Unique button styles (bg color + border-radius + font-size combos) */
  uniqueButtonStyles: number;
  /** Unique card/container styles */
  uniqueCardStyles: number;
  /** Unique input/form field styles */
  uniqueInputStyles: number;
  /** Unique border-radius values used */
  uniqueBorderRadii: number;
  /** Unique box-shadow values used */
  uniqueBoxShadows: number;
  /** Unique opacity values used */
  uniqueOpacityValues: number;
  /** Whether hover/focus states are present on interactive elements */
  interactiveElementsWithHover: number;
  totalInteractiveElements: number;
  /** Whether nav pattern is consistent across detected navigation elements */
  navConsistency: boolean;
  /** Number of CSS custom properties (proxy for design system usage) */
  cssCustomPropertyCount: number;
  /** Whether a CSS framework / design system is detected */
  hasDesignSystem: boolean;
}

// --- Motion & Interaction Metrics ---
export interface MotionMetrics {
  /** Number of CSS animations defined */
  cssAnimationCount: number;
  /** Number of elements with CSS transitions */
  cssTransitionCount: number;
  /** Transition duration values found (in ms) */
  transitionDurations: number[];
  /** Whether durations fall in the ideal range (200-800ms) */
  durationsInIdealRange: number;
  /** Easing functions used */
  easingFunctions: string[];
  /** Whether non-linear easing is used (ease-out, ease-in-out, cubic-bezier) */
  usesNaturalEasing: boolean;
  /** % of interactive elements with hover/focus states */
  hoverFocusCoverage: number;
  /** Whether scroll-triggered animations exist */
  hasScrollAnimations: boolean;
  /** Whether IntersectionObserver or scroll event listeners are detected */
  hasScrollListeners: boolean;
  /** Whether prefers-reduced-motion is respected */
  respectsReducedMotion: boolean;
}

// --- Imagery & Art Direction Metrics ---
export interface ImageryMetrics {
  /** Total images on page */
  totalImages: number;
  /** Images with alt text */
  imagesWithAlt: number;
  /** Images with empty/decorative alt (alt="") */
  imagesWithDecorativeAlt: number;
  /** Images without any alt attribute */
  imagesWithoutAlt: number;
  /** Whether images use srcset or picture element */
  responsiveImageCount: number;
  /** Images with visible compression artifacts or low resolution */
  lowQualityImageCount: number;
  /** Whether SVGs are used (proxy for custom illustration) */
  svgCount: number;
  /** Whether custom illustrations/icons are detected (inline SVGs) */
  inlineSVGCount: number;
  /** Video embeds count */
  videoCount: number;
}

// --- Responsiveness Metrics ---
export interface ResponsivenessMetrics {
  /** Whether viewport meta tag is set */
  hasViewportMeta: boolean;
  /** Number of CSS media queries detected */
  mediaQueryCount: number;
  /** Breakpoint values found */
  breakpoints: number[];
  /** Interactive elements smaller than 44x44px */
  smallTouchTargets: number;
  /** Total interactive elements measured */
  totalTouchTargets: number;
  /** Whether responsive images are used (srcset/picture) */
  usesResponsiveImages: boolean;
  /** Whether CSS uses relative units (rem, em, %, vw) vs fixed px */
  relativeUnitUsage: number; // 0-1 ratio
  /** Whether a mobile nav pattern exists (hamburger, drawer) */
  hasMobileNav: boolean;
}

// --- Overall Polish Metrics ---
export interface PolishMetrics {
  /** Whether favicon exists */
  hasFavicon: boolean;
  /** Whether OG meta tags exist */
  hasOGTags: boolean;
  /** Whether meta description exists */
  hasMetaDescription: boolean;
  /** Number of third-party scripts */
  thirdPartyScriptCount: number;
  /** Whether lazy loading is used for images */
  usesLazyLoading: boolean;
  /** Total DOM element count */
  domElementCount: number;
  /** Whether custom selection color is set (::selection) */
  hasCustomSelection: boolean;
  /** Whether custom scrollbar styling exists */
  hasCustomScrollbar: boolean;
  /** Whether 404-page handling is custom (not browser default) */
  /** Whether loading/skeleton states exist */
  hasLoadingStates: boolean;
  /** Console error count (if detectable) */
  consoleErrors: number;
}

// --- Combined Page Metrics ---
export interface DOMBasics {
  totalElements: number;
  textNodesApprox: number;
  maxDepth: number;
}

export interface PageMetrics {
  url: string;
  title: string;
  viewport: Viewport;
  dom: DOMBasics;
  visualHierarchy: VisualHierarchyMetrics;
  typography: TypographyMetrics;
  color: ColorMetrics;
  spacing: SpacingMetrics;
  consistency: ConsistencyMetrics;
  motion: MotionMetrics;
  imagery: ImageryMetrics;
  responsiveness: ResponsivenessMetrics;
  polish: PolishMetrics;
}
