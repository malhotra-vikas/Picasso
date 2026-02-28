import type { AnchorScores, PageMetrics } from '@picasso/shared';
import { SCORING_INSTRUCTIONS, JSON_FORMAT_REMINDER } from './shared.prompt.js';

export function buildConversionPrompt(anchors: AnchorScores, metrics: PageMetrics): string {
  return `You are evaluating the CONVERSION EFFECTIVENESS dimension of a website.

You are provided with:
1. A screenshot of the current viewport
2. DOM/CSS metrics extracted from the page
3. Preliminary anchor scores derived from algorithmic analysis

Your job is to REFINE the anchor scores based on visual context: CTA visibility and design quality, form usability, trust signal presentation, overall persuasiveness, and clarity of the value proposition.

${SCORING_INSTRUCTIONS}

Anchor scores:
${JSON.stringify(anchors.conversion, null, 2)}

Page metrics summary:
- CTAs found: ${metrics.conversion.ctaButtons.length} (${metrics.conversion.ctaButtons.filter((c) => c.aboveFold).length} above fold)
- Forms: ${metrics.conversion.forms.length}
- Trust signal types: ${metrics.conversion.trustSignals.map((s) => s.type).join(', ') || 'none'}
- Hero section: ${metrics.conversion.hasHeroSection ? 'yes' : 'no'}
- Hero heading: "${metrics.conversion.heroHeadingText.substring(0, 80)}"

Respond with this exact JSON structure:
{
  "subScores": {
    "ctaPresence": { "score": <number>, "justification": "<string>" },
    "formDesign": { "score": <number>, "justification": "<string>" },
    "trustSignals": { "score": <number>, "justification": "<string>" },
    "valuePropClarity": { "score": <number>, "justification": "<string>" },
    "frictionMinimization": { "score": <number>, "justification": "<string>" }
  },
  "overallImpression": "<1-2 sentence summary>",
  "strengths": ["<strength 1>", "<strength 2>"],
  "improvements": ["<improvement 1>", "<improvement 2>"]
}

${JSON_FORMAT_REMINDER}`;
}
