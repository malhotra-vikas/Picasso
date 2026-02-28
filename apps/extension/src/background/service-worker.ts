import { API_BASE_URL } from '../utils/constants.js';

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'EVALUATE') {
    handleEvaluate(message.scoringModel)
      .then((result) => sendResponse({ result }))
      .catch((err) => sendResponse({ error: err.message }));
    return true; // async response
  }
});

async function handleEvaluate(scoringModel: string) {
  // 1. Get current tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !tab.url) throw new Error('No active tab found');

  // 2. Capture screenshot
  const screenshotBase64 = await chrome.tabs.captureVisibleTab(tab.windowId, {
    format: 'png',
    quality: 80,
  });

  // 3. Inject and run content script to collect metrics
  const [metricsResult] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ['content-script.js'],
  });

  // Wait for metrics via messaging
  const metrics = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Metrics collection timed out')), 15000);
    chrome.tabs.sendMessage(tab.id!, { type: 'COLLECT_METRICS' }, (response) => {
      clearTimeout(timeout);
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve(response);
      }
    });
  });

  // 4. Get auth token
  const tokenResult = await chrome.storage.local.get('auth_token');
  const token = tokenResult.auth_token;
  if (!token) throw new Error('Not authenticated');

  // 5. Send to API
  const response = await fetch(`${API_BASE_URL}/evaluate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      url: tab.url,
      scoringModel,
      screenshotBase64: screenshotBase64.replace(/^data:image\/png;base64,/, ''),
      metrics,
      viewport: {
        width: tab.width ?? 1280,
        height: tab.height ?? 720,
      },
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'API request failed' }));
    throw new Error(err.error || `HTTP ${response.status}`);
  }

  return response.json();
}
