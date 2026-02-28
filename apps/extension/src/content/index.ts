import { collectDesignMetrics } from './design-metrics.js';
import { collectConversionMetrics } from './conversion-metrics.js';
import { collectEngagementMetrics } from './engagement-metrics.js';
import type { PageMetrics } from '@picasso/shared';

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'COLLECT_METRICS') {
    const metrics = collectAllMetrics();
    sendResponse(metrics);
  }
});

function collectAllMetrics(): PageMetrics {
  const dom = collectDOMBasics();

  return {
    url: window.location.href,
    title: document.title,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio,
    },
    dom,
    design: collectDesignMetrics(),
    conversion: collectConversionMetrics(),
    engagement: collectEngagementMetrics(),
  };
}

function collectDOMBasics() {
  const allElements = document.querySelectorAll('*');
  let maxDepth = 0;
  let textNodes = 0;

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) textNodes++;

  allElements.forEach((el) => {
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
