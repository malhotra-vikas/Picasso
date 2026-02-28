export interface Viewport {
  width: number;
  height: number;
  devicePixelRatio: number;
}

export interface TypographyMetrics {
  uniqueFontFamilies: number;
  topFonts: { family: string; count: number }[];
  avgFontSizePx: number;
  headingSizes: { tag: string; avgPx: number }[];
  fontSizeDistribution: number[];
  headingLevelsUsed: string[];
}

export interface ColorMetrics {
  uniqueTextColors: number;
  uniqueBgColors: number;
  topTextColors: { color: string; count: number }[];
  topBgColors: { color: string; count: number }[];
  primaryPalette: string[];
}

export interface LayoutMetrics {
  estimatedSectionCount: number;
  avgLineLengthChars: number;
  hasGridUsage: boolean;
  hasFlexboxUsage: boolean;
  alignmentConsistency: number;
}

export interface SpacingMetrics {
  marginValues: number[];
  paddingValues: number[];
  usesConsistentScale: boolean;
}

export interface DesignMetrics {
  typography: TypographyMetrics;
  colors: ColorMetrics;
  layout: LayoutMetrics;
  spacing: SpacingMetrics;
}

export interface CTAButton {
  text: string;
  aboveFold: boolean;
  prominent: boolean;
}

export interface FormInfo {
  inputCount: number;
  hasLabels: boolean;
  hasSubmit: boolean;
}

export interface TrustSignal {
  type: string;
  count: number;
}

export interface ConversionMetrics {
  ctaButtons: CTAButton[];
  forms: FormInfo[];
  trustSignals: TrustSignal[];
  hasHeroSection: boolean;
  heroHeadingText: string;
  heroSubheadingText: string;
}

export interface EngagementMetrics {
  wordCount: number;
  estimatedReadingTimeMin: number;
  interactiveElementCount: number;
  imageCount: number;
  imageWithAltCount: number;
  videoCount: number;
  lazyLoadedImageCount: number;
  sectionCount: number;
  hasStickyNav: boolean;
  hasScrollProgressIndicator: boolean;
  thirdPartyScriptEstimate: number;
  cssAnimationCount: number;
  cssTransitionCount: number;
}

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
  design: DesignMetrics;
  conversion: ConversionMetrics;
  engagement: EngagementMetrics;
}
