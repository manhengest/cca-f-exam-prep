const STORAGE_KEY = 'cca-prep-v1';

const DEFAULT_STATE = {
  version: 1,
  currentDay: 1,
  dayProgress: {},
  checklist: {},
  flashcards: {
    ratings: {},
    due: {},
    viewed: {},
    currentDomain: 'all',
    currentIndex: 0,
  },
  practice: {
    attempts: [],
    domainScores: {},
    scenarioScores: {},
  },
};

function deepMerge(target, source) {
  const out = { ...target };
  for (const key of Object.keys(source || {})) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      out[key] = deepMerge(target[key] || {}, source[key]);
    } else if (source[key] !== undefined) {
      out[key] = source[key];
    }
  }
  return out;
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    return deepMerge(DEFAULT_STATE, JSON.parse(raw));
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function updateState(mutator) {
  const state = loadState();
  mutator(state);
  saveState(state);
  return state;
}

export function getDayProgress(day) {
  const state = loadState();
  return state.dayProgress[day] || {
    'morning-read': false,
    'morning-summarize': false,
    'afternoon-exercises': false,
    'afternoon-review': false,
  };
}

export function setDayBlock(day, block, checked) {
  return updateState((state) => {
    if (!state.dayProgress[day]) {
      state.dayProgress[day] = {};
    }
    state.dayProgress[day][block] = checked;
  });
}

export function setCurrentDay(day) {
  return updateState((state) => {
    state.currentDay = day;
  });
}

export function getDayCompletionPercent(day) {
  const progress = getDayProgress(day);
  const blocks = Object.values(progress);
  if (!blocks.length) return 0;
  return Math.round((blocks.filter(Boolean).length / blocks.length) * 100);
}

function bumpScore(scores, key, correct) {
  if (!scores[key]) scores[key] = { correct: 0, total: 0 };
  scores[key].total += 1;
  if (correct) scores[key].correct += 1;
}

export function recordPracticeAttempt({ questionId, domain, scenarioId, correct }) {
  return updateState((state) => {
    state.practice.attempts.push({
      questionId,
      domain,
      scenarioId,
      correct,
      at: Date.now(),
    });

    if (domain) bumpScore(state.practice.domainScores, domain, correct);
    if (scenarioId) bumpScore(state.practice.scenarioScores, scenarioId, correct);
  });
}

export function getWeakArea(domains) {
  const state = loadState();
  let worst = null;

  for (const d of domains) {
    const scores = state.practice.domainScores[d.id];
    if (!scores || scores.total < 3) continue;
    const accuracy = scores.correct / scores.total;
    if (!worst || accuracy < worst.accuracy) {
      worst = { domain: d, accuracy: Math.round(accuracy * 100) };
    }
  }

  return worst;
}

export function toggleChecklistItem(id, checked) {
  return updateState((state) => {
    state.checklist[id] = checked;
  });
}

export function getChecklistProgress(checklistData) {
  const state = loadState();
  const allIds = [
    ...checklistData.finalReading.map((i) => i.id),
    ...checklistData.summaryItems.map((i) => i.id),
  ];
  const done = allIds.filter((id) => state.checklist[id]).length;
  return { done, total: allIds.length };
}

export function exportProgress() {
  return JSON.stringify(loadState(), null, 2);
}

export function importProgress(json) {
  const parsed = JSON.parse(json);
  saveState(deepMerge(DEFAULT_STATE, parsed));
}
