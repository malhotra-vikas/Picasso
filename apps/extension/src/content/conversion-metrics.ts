import type { ConversionMetrics } from '@picasso/shared';

const CTA_PATTERNS = /\b(get started|sign up|signup|subscribe|buy now|try free|start free|join|register|download|learn more|contact us|book a demo|request demo|add to cart|shop now|order now|claim|activate)\b/i;

export function collectConversionMetrics(): ConversionMetrics {
  return {
    ctaButtons: collectCTAs(),
    forms: collectForms(),
    trustSignals: collectTrustSignals(),
    hasHeroSection: detectHeroSection(),
    heroHeadingText: getHeroHeading(),
    heroSubheadingText: getHeroSubheading(),
  };
}

function collectCTAs() {
  const buttons = document.querySelectorAll('a, button, [role="button"], input[type="submit"]');
  const foldY = window.innerHeight;
  const ctas: { text: string; aboveFold: boolean; prominent: boolean }[] = [];

  buttons.forEach((el) => {
    const text = (el.textContent?.trim() ?? '').substring(0, 100);
    if (!text || !CTA_PATTERNS.test(text)) return;

    const rect = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    const bgColor = style.backgroundColor;
    const fontSize = parseFloat(style.fontSize);

    // "Prominent" = has a visible background color and is reasonably sized
    const hasBackground =
      bgColor !== 'rgba(0, 0, 0, 0)' && bgColor !== 'transparent';
    const isLargeEnough = rect.width > 80 && rect.height > 30;

    ctas.push({
      text,
      aboveFold: rect.top < foldY,
      prominent: hasBackground && isLargeEnough && fontSize >= 14,
    });
  });

  return ctas;
}

function collectForms() {
  const forms = document.querySelectorAll('form');
  return Array.from(forms).map((form) => {
    const inputs = form.querySelectorAll('input:not([type="hidden"]):not([type="submit"]), textarea, select');
    const labels = form.querySelectorAll('label');
    const submit = form.querySelector('button[type="submit"], input[type="submit"], button:not([type])');

    return {
      inputCount: inputs.length,
      hasLabels: labels.length >= inputs.length * 0.5,
      hasSubmit: !!submit,
    };
  });
}

function collectTrustSignals() {
  const signals: { type: string; count: number }[] = [];

  // Testimonials / reviews
  const testimonialPatterns = document.querySelectorAll(
    'blockquote, [class*="testimonial"], [class*="review"], [class*="quote"]'
  );
  if (testimonialPatterns.length > 0) {
    signals.push({ type: 'testimonials', count: testimonialPatterns.length });
  }

  // Star ratings
  const starElements = document.querySelectorAll(
    '[class*="star"], [class*="rating"], [aria-label*="star"]'
  );
  if (starElements.length > 0) {
    signals.push({ type: 'ratings', count: starElements.length });
  }

  // Security badges / trust badges
  const badges = document.querySelectorAll(
    'img[alt*="secure"], img[alt*="trust"], img[alt*="verified"], img[alt*="ssl"], [class*="badge"], [class*="trust"]'
  );
  if (badges.length > 0) {
    signals.push({ type: 'badges', count: badges.length });
  }

  // Social proof numbers
  const socialProofRegex = /(\d[\d,]*\+?)\s*(customers?|users?|companies|businesses|teams|people|downloads)/i;
  const bodyText = document.body.innerText;
  const socialMatch = bodyText.match(socialProofRegex);
  if (socialMatch) {
    signals.push({ type: 'social_proof', count: 1 });
  }

  // Partner/client logos
  const logoSections = document.querySelectorAll(
    '[class*="logo"], [class*="partner"], [class*="client"], [class*="trusted"]'
  );
  if (logoSections.length > 0) {
    signals.push({ type: 'partner_logos', count: logoSections.length });
  }

  return signals;
}

function detectHeroSection(): boolean {
  const h1 = document.querySelector('h1');
  if (!h1) return false;
  const rect = h1.getBoundingClientRect();
  return rect.top < window.innerHeight;
}

function getHeroHeading(): string {
  const h1 = document.querySelector('h1');
  return h1?.textContent?.trim().substring(0, 200) ?? '';
}

function getHeroSubheading(): string {
  const h1 = document.querySelector('h1');
  if (!h1) return '';
  const next = h1.nextElementSibling;
  if (next && ['P', 'H2', 'SPAN', 'DIV'].includes(next.tagName)) {
    return next.textContent?.trim().substring(0, 300) ?? '';
  }
  return '';
}
