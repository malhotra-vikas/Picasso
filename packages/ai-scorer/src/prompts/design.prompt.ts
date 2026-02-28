import type { AnchorScores, PageMetrics } from '@picasso/shared';
import { SCORING_INSTRUCTIONS, JSON_FORMAT_REMINDER } from './shared.prompt.js';

export function buildDesignPrompt(anchors: AnchorScores, metrics: PageMetrics): string {
  return `You are evaluating the DESIGN/VISUAL APPEAL dimension of a website.

You are provided with:
1. A screenshot of the current viewport
2. DOM/CSS metrics extracted from the page
3. Preliminary anchor scores derived from algorithmic analysis

Your job is to REFINE the anchor scores based on visual context the screenshot reveals that raw metrics cannot capture (e.g., aesthetic cohesion, brand consistency, visual rhythm, whitespace quality, overall polish).

${SCORING_INSTRUCTIONS}

Anchor scores:
${JSON.stringify(anchors.design, null, 2)}

Page metrics summary:
- Font families: ${metrics.design.typography.uniqueFontFamilies}
- Heading levels: ${metrics.design.typography.headingLevelsUsed.join(', ') || 'none'}
- Unique text colors: ${metrics.design.colors.uniqueTextColors}
- Unique bg colors: ${metrics.design.colors.uniqueBgColors}
- Uses grid: ${metrics.design.layout.hasGridUsage}
- Uses flexbox: ${metrics.design.layout.hasFlexboxUsage}
- Section count: ${metrics.design.layout.estimatedSectionCount}

Respond with this exact JSON structure:
{
  "subScores": {
    "typography": { "score": <number>, "justification": "<string>" },
    "colorHarmony": { "score": <number>, "justification": "<string>" },
    "spacing": { "score": <number>, "justification": "<string>" },
    "visualHierarchy": { "score": <number>, "justification": "<string>" },
    "layoutConsistency": { "score": <number>, "justification": "<string>" }
  },
  "overallImpression": "<1-2 sentence summary>",
  "strengths": ["<strength 1>", "<strength 2>"],
  "improvements": ["<improvement 1>", "<improvement 2>"]
}

${JSON_FORMAT_REMINDER}`;
}
