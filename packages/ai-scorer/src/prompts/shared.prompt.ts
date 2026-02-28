export const SCORING_INSTRUCTIONS = `
CONSTRAINTS:
- Each sub-score MUST be within +-2 of its anchor score
- Each sub-score MUST be between 1 and 10
- You MUST provide a 1-sentence justification for each adjustment
- Respond with ONLY valid JSON matching the required schema — no markdown, no explanation outside JSON
`;

export const JSON_FORMAT_REMINDER = `
CRITICAL: Your response must be ONLY a valid JSON object. Do not wrap in markdown code blocks.
Do not include any text before or after the JSON.
`;
