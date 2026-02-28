import type { AnchorScores, PageMetrics } from '@picasso/shared';
import { SCORING_INSTRUCTIONS, JSON_FORMAT_REMINDER } from './shared.prompt.js';

export function buildEngagementPrompt(anchors: AnchorScores, metrics: PageMetrics): string {
  return `You are evaluating the ENGAGEMENT dimension of a website.

You are provided with:
1. A screenshot of the current viewport
2. DOM/CSS metrics extracted from the page
3. Preliminary anchor scores derived from algorithmic analysis

Your job is to REFINE the anchor scores based on visual context: content readability and appeal, visual interest that encourages scrolling, interactive element quality, media usage quality, and perceived load speed.

${SCORING_INSTRUCTIONS}

Anchor scores:
${JSON.stringify(anchors.engagement, null, 2)}

Page metrics summary:
- Word count: ${metrics.engagement.wordCount} (~${metrics.engagement.estimatedReadingTimeMin} min read)
- Interactive elements: ${metrics.engagement.interactiveElementCount}
- Images: ${metrics.engagement.imageCount} (${metrics.engagement.imageWithAltCount} with alt)
- Videos: ${metrics.engagement.videoCount}
- Content sections: ${metrics.engagement.sectionCount}
- Sticky nav: ${metrics.engagement.hasStickyNav ? 'yes' : 'no'}
- Animations: ${metrics.engagement.cssAnimationCount}, Transitions: ${metrics.engagement.cssTransitionCount}

Respond with this exact JSON structure:
{
  "subScores": {
    "contentDensity": { "score": <number>, "justification": "<string>" },
    "interactivity": { "score": <number>, "justification": "<string>" },
    "mediaRichness": { "score": <number>, "justification": "<string>" },
    "scrollDepthSignals": { "score": <number>, "justification": "<string>" },
    "loadPerformance": { "score": <number>, "justification": "<string>" }
  },
  "overallImpression": "<1-2 sentence summary>",
  "strengths": ["<strength 1>", "<strength 2>"],
  "improvements": ["<improvement 1>", "<improvement 2>"]
}

${JSON_FORMAT_REMINDER}`;
}
