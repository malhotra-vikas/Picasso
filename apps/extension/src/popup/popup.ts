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

  // Final score + rating
  document.getElementById('overall-value')!.textContent = result.finalScore.toFixed(1);
  document.getElementById('overall-rating')!.textContent = result.rating;
  colorizeRing(document.getElementById('overall-ring')!, result.finalScore);

  // Verdict
  document.getElementById('verdict-text')!.textContent = result.verdict;

  // Criteria cards
  const container = document.getElementById('criteria-container')!;
  container.innerHTML = '';

  for (const [criterionKey, criterion] of Object.entries(result.criteria)) {
    const card = document.createElement('div');
    card.className = 'criterion-card';
    card.addEventListener('click', () => card.classList.toggle('expanded'));

    const scoreStr = criterion.score.toFixed(1);
    const color = scoreColor(criterion.score);

    let subsHTML = '';
    for (const sub of criterion.subSignals) {
      subsHTML += `
        <div class="sub-score-row" title="${escapeHTML(sub.explanation)}">
          <span class="sub-score-name">${escapeHTML(sub.label)}</span>
          <div class="sub-score-bar">
            <div class="sub-score-fill" style="width: ${sub.score * 10}%; background: ${scoreColor(sub.score)}"></div>
          </div>
          <span class="sub-score-value">${sub.score.toFixed(1)}</span>
        </div>
      `;
    }

    card.innerHTML = `
      <div class="criterion-header">
        <span class="criterion-name">${escapeHTML(criterion.label)}</span>
        <span class="criterion-score" style="color: ${color}">${scoreStr}</span>
      </div>
      <div class="sub-scores">${subsHTML}</div>
    `;

    container.appendChild(card);
  }

  // Strengths
  const strengthsList = document.getElementById('strengths-list')!;
  strengthsList.innerHTML = result.topStrengths.map(s => `<li>${escapeHTML(s)}</li>`).join('');

  // Improvements
  const improvementsList = document.getElementById('improvements-list')!;
  improvementsList.innerHTML = result.topImprovements.map(i => `<li>${escapeHTML(i)}</li>`).join('');
}

function escapeHTML(str: string): string {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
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
