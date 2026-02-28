import type { SubSignalScore, CriterionScore } from '@picasso/shared';
import type { MotionMetrics } from '@picasso/shared';
import { MOTION_INTERACTION_SIGNALS, clampScore, weightedAverage } from '@picasso/shared';

export function scoreMotionInteraction(m: MotionMetrics): CriterionScore {
  const subSignals: SubSignalScore[] = [];

  // 1. Purpose-Driven Animation (25%)
  {
    const totalAnimations = m.cssAnimationCount + m.cssTransitionCount;
    let score = 5;
    if (totalAnimations === 0) score = 5; // No animations — neutral
    else if (totalAnimations >= 3 && totalAnimations <= 20) score = 9;
    else if (totalAnimations >= 1 && totalAnimations <= 30) score = 7;
    else if (totalAnimations > 30) score = 5; // Too many = likely gratuitous
    subSignals.push({
      ...MOTION_INTERACTION_SIGNALS[0], score: clampScore(score),
      explanation: `${m.cssAnimationCount} animations, ${m.cssTransitionCount} transitions. ${score >= 8 ? 'Animations appear purposeful.' : totalAnimations === 0 ? 'No animations detected.' : 'Animation count suggests possible overuse.'}`,
    });
  }

  // 2. Timing & Duration (20%)
  {
    const total = m.transitionDurations.length;
    let score = 5;
    if (total > 0) {
      const idealRatio = m.durationsInIdealRange / total;
      score = idealRatio >= 0.9 ? 10
        : idealRatio >= 0.7 ? 8
        : idealRatio >= 0.5 ? 6 : 4;
    }
    subSignals.push({
      ...MOTION_INTERACTION_SIGNALS[1], score: clampScore(score),
      explanation: `${m.durationsInIdealRange}/${total} transition durations in ideal 200-800ms range. ${score >= 8 ? 'Well-tuned timing.' : total === 0 ? 'No transitions to evaluate.' : 'Some durations feel too fast or sluggish.'}`,
    });
  }

  // 3. Easing Curves (15%)
  {
    let score = m.usesNaturalEasing ? 9 : 5;
    // Penalize if all linear
    const allLinear = m.easingFunctions.length > 0 && m.easingFunctions.every(e => e === 'linear');
    if (allLinear) score = 3;
    subSignals.push({
      ...MOTION_INTERACTION_SIGNALS[2], score: clampScore(score),
      explanation: `${m.usesNaturalEasing ? 'Natural easing functions used (ease-out, cubic-bezier).' : 'No natural easing detected.'} ${allLinear ? 'All transitions are linear — feels robotic.' : ''} ${score >= 8 ? 'Smooth, natural motion.' : 'Easing could feel more organic.'}`,
    });
  }

  // 4. Hover & Focus States (20%)
  {
    let score = m.hoverFocusCoverage >= 0.9 ? 10
      : m.hoverFocusCoverage >= 0.7 ? 8
      : m.hoverFocusCoverage >= 0.5 ? 6
      : m.hoverFocusCoverage >= 0.3 ? 4 : 2;
    subSignals.push({
      ...MOTION_INTERACTION_SIGNALS[3], score: clampScore(score),
      explanation: `${Math.round(m.hoverFocusCoverage * 100)}% of interactive elements have hover/focus states. ${score >= 8 ? 'Every interactive element feels alive.' : 'Some elements feel dead on hover.'}`,
    });
  }

  // 5. Scroll-Based Interaction (10%)
  {
    let score = 5;
    if (m.hasScrollAnimations || m.hasScrollListeners) {
      score = 8;
    }
    subSignals.push({
      ...MOTION_INTERACTION_SIGNALS[4], score: clampScore(score),
      explanation: `${m.hasScrollAnimations ? 'Scroll-triggered animations detected.' : m.hasScrollListeners ? 'Scroll listeners detected.' : 'No scroll-based interactions.'} ${score >= 8 ? 'Scroll interactions add depth.' : 'No scroll-based enhancements.'}`,
    });
  }

  // 6. Reduced Motion Respect (10%)
  {
    const score = m.respectsReducedMotion ? 10 : 4;
    subSignals.push({
      ...MOTION_INTERACTION_SIGNALS[5], score: clampScore(score),
      explanation: `${m.respectsReducedMotion ? 'prefers-reduced-motion media query found.' : 'No reduced motion support detected.'} ${score >= 8 ? 'Accessible motion handling.' : 'Should honor prefers-reduced-motion.'}`,
    });
  }

  const score = weightedAverage(subSignals.map(s => ({ value: s.score, weight: s.weight })));

  return {
    criterion: 'motionInteraction',
    label: 'Motion & Interaction',
    score,
    subSignals,
    keySignal: 'Every hover, transition, and scroll animation feels intentional — nothing jitters, nothing lingers.',
  };
}
