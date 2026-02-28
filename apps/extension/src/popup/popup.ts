import { getSession, signIn, signUp, signOut, getAccessToken } from '../auth/token-manager.js';
import { apiRequest } from '../api/client.js';
import type { EvaluateResponse } from '@picasso/shared';

type ScoringModel = 'heuristic' | 'ai_dom';

let currentModel: ScoringModel = 'heuristic';

// DOM elements
const authView = document.getElementById('auth-view')!;
const mainView = document.getElementById('main-view')!;
const settingsView = document.getElementById('settings-view')!;
const loadingEl = document.getElementById('loading')!;
const scoresEl = document.getElementById('scores')!;
const evaluateBtn = document.getElementById('evaluate-btn')!;

// Auth elements
const emailInput = document.getElementById('email-input') as HTMLInputElement;
const passwordInput = document.getElementById('password-input') as HTMLInputElement;
const loginBtn = document.getElementById('login-btn')!;
const signupBtn = document.getElementById('signup-btn')!;
const logoutBtn = document.getElementById('logout-btn')!;

// Navigation
const settingsBtn = document.getElementById('settings-btn')!;
const backBtn = document.getElementById('back-btn')!;

function showView(view: 'auth' | 'main' | 'settings') {
  authView.classList.toggle('hidden', view !== 'auth');
  mainView.classList.toggle('hidden', view !== 'main');
  settingsView.classList.toggle('hidden', view !== 'settings');
}

// Model tabs
document.querySelectorAll('.model-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.model-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    currentModel = (tab as HTMLElement).dataset.model as ScoringModel;
  });
});

// Dimension card expand/collapse
document.querySelectorAll('.dimension-card').forEach((card) => {
  card.addEventListener('click', () => card.classList.toggle('expanded'));
});

// Auth handlers
loginBtn.addEventListener('click', async () => {
  try {
    await signIn(emailInput.value, passwordInput.value);
    showView('main');
  } catch (e: unknown) {
    alert((e as Error).message);
  }
});

signupBtn.addEventListener('click', async () => {
  try {
    await signUp(emailInput.value, passwordInput.value);
    showView('main');
  } catch (e: unknown) {
    alert((e as Error).message);
  }
});

logoutBtn.addEventListener('click', async () => {
  await signOut();
  showView('auth');
});

settingsBtn.addEventListener('click', () => showView('settings'));
backBtn.addEventListener('click', () => showView('main'));

// Evaluate
evaluateBtn.addEventListener('click', async () => {
  evaluateBtn.classList.add('hidden');
  loadingEl.classList.remove('hidden');
  scoresEl.classList.add('hidden');

  try {
    // Request evaluation from background script
    const response = await chrome.runtime.sendMessage({
      type: 'EVALUATE',
      scoringModel: currentModel,
    });

    if (response.error) {
      throw new Error(response.error);
    }

    renderScores(response.result as EvaluateResponse);
  } catch (e: unknown) {
    alert((e as Error).message);
  } finally {
    loadingEl.classList.add('hidden');
    evaluateBtn.classList.remove('hidden');
  }
});

function renderScores(result: EvaluateResponse) {
  scoresEl.classList.remove('hidden');

  // Overall
  document.getElementById('overall-value')!.textContent = result.overall.toFixed(1);
  colorizeRing(document.getElementById('overall-ring')!, result.overall);

  // Dimensions
  renderDimension('design', result.design);
  renderDimension('conversion', result.conversion);
  renderDimension('engagement', result.engagement);

  // Strengths
  const strengthsList = document.getElementById('strengths-list')!;
  strengthsList.innerHTML = result.strengths.map((s) => `<li>${s}</li>`).join('');

  // Improvements
  const improvementsList = document.getElementById('improvements-list')!;
  improvementsList.innerHTML = result.improvements.map((i) => `<li>${i}</li>`).join('');
}

function renderDimension(
  name: string,
  dim: { score: number; subScores: Record<string, { score: number; explanation: string }> }
) {
  document.getElementById(`${name}-score`)!.textContent = dim.score.toFixed(1);

  const subsContainer = document.getElementById(`${name}-subs`)!;
  subsContainer.innerHTML = '';

  for (const [subName, sub] of Object.entries(dim.subScores)) {
    const row = document.createElement('div');
    row.className = 'sub-score-row';
    row.innerHTML = `
      <span class="sub-score-name">${formatSubScoreName(subName)}</span>
      <div class="sub-score-bar">
        <div class="sub-score-fill" style="width: ${sub.score * 10}%; background: ${scoreColor(sub.score)}"></div>
      </div>
      <span class="sub-score-value">${sub.score.toFixed(1)}</span>
    `;
    row.title = sub.explanation;
    subsContainer.appendChild(row);
  }
}

function formatSubScoreName(name: string): string {
  return name.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());
}

function scoreColor(score: number): string {
  if (score >= 8) return 'var(--accent-green)';
  if (score >= 5) return 'var(--accent-yellow)';
  return 'var(--accent-red)';
}

function colorizeRing(el: HTMLElement, score: number) {
  el.style.borderColor = scoreColor(score);
}

// Init: check session
(async () => {
  const session = await getSession();
  if (session) {
    await getAccessToken();
    showView('main');
  } else {
    showView('auth');
  }
})();
