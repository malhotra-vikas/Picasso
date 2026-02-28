import type { PageMetrics } from '@picasso/shared';
import { collectVisualHierarchy } from './collect-visual-hierarchy.js';
import { collectTypography } from './collect-typography.js';
import { collectColor } from './collect-color.js';
import { collectSpacing } from './collect-spacing.js';
import { collectConsistency } from './collect-consistency.js';
import { collectMotion } from './collect-motion.js';
import { collectImagery } from './collect-imagery.js';
import { collectResponsiveness } from './collect-responsiveness.js';
import { collectPolish } from './collect-polish.js';

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'COLLECT_METRICS') {
    const metrics = collectAllMetrics();
    sendResponse(metrics);
  }
});

function collectAllMetrics(): PageMetrics {
  return {
    url: window.location.href,
    title: document.title,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio,
    },
    dom: collectDOMBasics(),
    visualHierarchy: collectVisualHierarchy(),
    typography: collectTypography(),
    color: collectColor(),
    spacing: collectSpacing(),
    consistency: collectConsistency(),
    motion: collectMotion(),
    imagery: collectImagery(),
    responsiveness: collectResponsiveness(),
    polish: collectPolish(),
  };
}

function collectDOMBasics() {
  const allElements = document.querySelectorAll('*');
  let maxDepth = 0;
  let textNodes = 0;

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) textNodes++;

  // Sample depth calculation (limit to avoid perf issues)
  const sample = Array.from(allElements).slice(0, 200);
  sample.forEach(el => {
    let depth = 0;
    let node: Element | null = el;
    while (node) {
      depth++;
      node = node.parentElement;
    }
    if (depth > maxDepth) maxDepth = depth;
  });

  return {
    totalElements: allElements.length,
    textNodesApprox: textNodes,
    maxDepth,
  };
}
