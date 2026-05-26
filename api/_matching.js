const EXACT_FIELDS = [
  'idealDate',
  'preferredHangout',
  'weekendActivity'
];

const ARRAY_FIELDS = [
  'traitsValued',
  'friendsDescribe',
  'matchYears'
];

const SLIDER_FIELDS = [
  'adultsSilly',
  'sarcasticHumor',
  'activeLifestyle',
  'cityOrCountry',
  'lastFinishedBook',
  'lgbtqOk'
];

const KMK_FIELDS = [
  'kmkADT',
  'kmk198Events'
];

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function toArray(value) {
  return Array.isArray(value) ? value : [];
}

function overlapCount(a, b) {
  const setB = new Set(toArray(b));
  return toArray(a).filter((item) => setB.has(item)).length;
}

function getKMKSlot(answer, option) {
  if (!answer || typeof answer !== 'object') return null;

  for (const slot of ['kiss', 'marry', 'kill']) {
    if (Array.isArray(answer[slot]) && answer[slot].includes(option)) {
      return slot;
    }
  }

  return null;
}

function scoreKMK(aAnswer, bAnswer) {
  const options = new Set();

  for (const answer of [aAnswer, bAnswer]) {
    if (!answer || typeof answer !== 'object') continue;

    for (const slot of ['kiss', 'marry', 'kill']) {
      for (const option of toArray(answer[slot])) {
        options.add(option);
      }
    }
  }

  let score = 0;

  for (const option of options) {
    const aSlot = getKMKSlot(aAnswer, option);
    const bSlot = getKMKSlot(bAnswer, option);

    if (!aSlot || !bSlot) continue;

    if (aSlot === bSlot) {
      score += aSlot === 'kill' ? 1 : 4;
    } else if (aSlot !== 'kill' && bSlot !== 'kill') {
      score += 2;
    } else {
      score -= 1;
    }
  }

  return score;
}

function scorePair(a, b) {
  const aEmail = normalizeEmail(a.email);
  const bEmail = normalizeEmail(b.email);

  if (!aEmail || !bEmail || aEmail === bEmail) {
    return Number.NEGATIVE_INFINITY;
  }

  let score = 0;

  for (const field of EXACT_FIELDS) {
    if (a[field] && b[field] && a[field] === b[field]) {
      score += 10;
    }
  }

  for (const field of ARRAY_FIELDS) {
    score += overlapCount(a[field], b[field]) * 5;
  }

  for (const field of SLIDER_FIELDS) {
    const aValue = Number(a[field]);
    const bValue = Number(b[field]);

    if (Number.isFinite(aValue) && Number.isFinite(bValue)) {
      const diff = Math.abs(aValue - bValue);
      score += Math.max(0, 6 - diff) * 2;
    }
  }

  for (const field of KMK_FIELDS) {
    score += scoreKMK(a[field], b[field]);
  }

  return score;
}

function publicMatchInfo(user, score) {
  return {
    name: user.name || '',
    email: normalizeEmail(user.email),
    year: user.year || '',
    idealDate: user.idealDate || '',
    preferredHangout: user.preferredHangout || '',
    weekendActivity: user.weekendActivity || '',
    score
  };
}

function addMatch(resultMap, user, matches, groupType) {
  const email = normalizeEmail(user.email);

  resultMap.set(email, {
    email,
    name: user.name || '',
    year: user.year || '',
    groupType,
    groupSize: matches.length + 1,
    matches,
    released: false,
    generatedAt: new Date().toISOString()
  });
}

function pickBestTriple(users) {
  let bestTriple = null;
  let bestScore = Number.NEGATIVE_INFINITY;

  for (let i = 0; i < users.length; i += 1) {
    for (let j = i + 1; j < users.length; j += 1) {
      for (let k = j + 1; k < users.length; k += 1) {
        const a = users[i];
        const b = users[j];
        const c = users[k];

        const score =
          scorePair(a, b) +
          scorePair(a, c) +
          scorePair(b, c);

        if (score > bestScore) {
          bestScore = score;
          bestTriple = [a, b, c];
        }
      }
    }
  }

  return bestTriple;
}

function buildPairings(rawUsers) {
  const users = rawUsers
    .filter((user) => normalizeEmail(user.email) && user.name)
    .map((user) => ({
      ...user,
      email: normalizeEmail(user.email)
    }))
    .sort((a, b) => normalizeEmail(a.email).localeCompare(normalizeEmail(b.email)));

  const resultMap = new Map();
  let remaining = [...users];

  if (remaining.length === 0) {
    return [];
  }

  if (remaining.length === 1) {
    const onlyUser = remaining[0];
    addMatch(resultMap, onlyUser, [], 'single');
    return Array.from(resultMap.values());
  }

  if (remaining.length % 2 === 1 && remaining.length >= 3) {
    const triple = pickBestTriple(remaining);
    const tripleEmails = new Set(triple.map((user) => normalizeEmail(user.email)));

    for (const user of triple) {
      const matches = triple
        .filter((other) => normalizeEmail(other.email) !== normalizeEmail(user.email))
        .map((other) => publicMatchInfo(other, scorePair(user, other)));

      addMatch(resultMap, user, matches, 'triple');
    }

    remaining = remaining.filter((user) => !tripleEmails.has(normalizeEmail(user.email)));
  }

  while (remaining.length >= 2) {
    let bestI = 0;
    let bestJ = 1;
    let bestScore = Number.NEGATIVE_INFINITY;

    for (let i = 0; i < remaining.length; i += 1) {
      for (let j = i + 1; j < remaining.length; j += 1) {
        const score = scorePair(remaining[i], remaining[j]);

        if (score > bestScore) {
          bestScore = score;
          bestI = i;
          bestJ = j;
        }
      }
    }

    const userA = remaining[bestI];
    const userB = remaining[bestJ];

    addMatch(resultMap, userA, [publicMatchInfo(userB, bestScore)], 'pair');
    addMatch(resultMap, userB, [publicMatchInfo(userA, bestScore)], 'pair');

    remaining = remaining.filter((_, index) => index !== bestI && index !== bestJ);
  }

  return Array.from(resultMap.values());
}

module.exports = {
  buildPairings,
  scorePair,
  normalizeEmail
};