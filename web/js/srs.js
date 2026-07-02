const INTERVALS = {
  easy: 7,
  medium: 3,
  hard: 1,
};

export function scheduleNext(level) {
  const days = INTERVALS[level] ?? INTERVALS.medium;
  const due = new Date();
  due.setDate(due.getDate() + days);
  return due.toISOString();
}

export function getDueCards(cards, ratings, dueMap) {
  const now = Date.now();
  return cards.filter((card) => {
    const rating = ratings[card.id];
    if (!rating) return false;
    const dueAt = dueMap[card.id];
    if (!dueAt) return true;
    return new Date(dueAt).getTime() <= now;
  });
}

export function getDueCount(cards, ratings, dueMap) {
  return getDueCards(cards, ratings, dueMap).length;
}

export function getOverdueByDomain(cards, ratings, dueMap, domainWeights) {
  const due = getDueCards(cards, ratings, dueMap);
  const counts = {};
  for (const card of due) {
    counts[card.domain] = (counts[card.domain] || 0) + 1;
  }

  let nudge = null;
  for (const [domain, count] of Object.entries(counts)) {
    const weight = domainWeights[domain] ?? 0;
    if (count > 0 && weight >= 20) {
      nudge = { domain: Number(domain), count, weight };
      break;
    }
  }
  return { counts, nudge };
}
