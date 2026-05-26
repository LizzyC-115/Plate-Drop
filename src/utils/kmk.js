// src/utils/kmk.js

export const KMK_SLOTS = ["kiss", "marry", "kill"];

export const KMK_SLOT_LIMIT = 2;

export const EMPTY_KMK_ANSWER = {
  kiss: [],
  marry: [],
  kill: [],
};

export function normalizeKMKAnswer(answer) {
  return {
    kiss: Array.isArray(answer?.kiss) ? answer.kiss : [],
    marry: Array.isArray(answer?.marry) ? answer.marry : [],
    kill: Array.isArray(answer?.kill) ? answer.kill : [],
  };
}

export function removeOptionFromAllSlots(currentAnswer, optionId) {
  const answer = normalizeKMKAnswer(currentAnswer);

  return {
    kiss: answer.kiss.filter((id) => id !== optionId),
    marry: answer.marry.filter((id) => id !== optionId),
    kill: answer.kill.filter((id) => id !== optionId),
  };
}

export function assignKMKSlot(currentAnswer, slot, optionId) {
  const answerWithoutOption = removeOptionFromAllSlots(currentAnswer, optionId);
  const currentSlotValues = answerWithoutOption[slot];

  if (currentSlotValues.length >= KMK_SLOT_LIMIT) {
    return answerWithoutOption;
  }

  return {
    ...answerWithoutOption,
    [slot]: [...currentSlotValues, optionId],
  };
}

export function clearKMKSlot(currentAnswer, slot) {
  const answer = normalizeKMKAnswer(currentAnswer);

  return {
    ...answer,
    [slot]: [],
  };
}

export function removeOptionFromSlot(currentAnswer, slot, optionId) {
  const answer = normalizeKMKAnswer(currentAnswer);

  return {
    ...answer,
    [slot]: answer[slot].filter((id) => id !== optionId),
  };
}

export function getKMKSlotForOption(answer, optionId) {
  const normalized = normalizeKMKAnswer(answer);

  for (const slot of KMK_SLOTS) {
    if (normalized[slot].includes(optionId)) {
      return slot;
    }
  }

  return null;
}

export function isKMKComplete(answer) {
  const normalized = normalizeKMKAnswer(answer);

  return KMK_SLOTS.every((slot) => normalized[slot].length === KMK_SLOT_LIMIT);
}