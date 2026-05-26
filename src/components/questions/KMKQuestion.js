// src/components/questions/KMKQuestion.js

import React, { useMemo, useState } from "react";
import {
  KMK_SLOT_LIMIT,
  KMK_SLOTS,
  assignKMKSlot,
  clearKMKSlot,
  getKMKSlotForOption,
  isKMKComplete,
  normalizeKMKAnswer,
  removeOptionFromSlot,
} from "../../utils/kmk";
import "./KMKQuestion.css";

const SLOT_LABELS = {
  kiss: "Kiss",
  marry: "Marry",
  kill: "Kill",
};

const SLOT_EMOJIS = {
  kiss: "💋",
  marry: "💍",
  kill: "💀",
};

function getOptionLabel(option) {
  if (typeof option === "string") {
    return option;
  }

  return (
    option.label ||
    option.text ||
    option.name ||
    option.title ||
    option.displayName ||
    "Unknown option"
  );
}

function getOptionId(option, index) {
  if (typeof option === "string") {
    return option;
  }

  return option.id || option.value || option.key || option.slug || `option-${index}`;
}

function getOptionImage(option) {
  if (typeof option === "string") {
    return null;
  }

  return option.imageUrl || option.image || option.src || option.photoUrl || null;
}

export default function KMKQuestion({
  question,
  value,
  onChange,
  onNext,
  disabled = false,
}) {
  const [selectedOptionId, setSelectedOptionId] = useState(null);

  const answer = normalizeKMKAnswer(value);

  const options = useMemo(() => {
    const rawOptions = question.options || question.choices || question.answers || [];

    return rawOptions.map((option, index) => {
      return {
        raw: option,
        id: getOptionId(option, index),
        label: getOptionLabel(option),
        imageUrl: getOptionImage(option),
      };
    });
  }, [question]);

  const optionById = useMemo(() => {
    return new Map(options.map((option) => [option.id, option]));
  }, [options]);

  const selectedOption = selectedOptionId ? optionById.get(selectedOptionId) : null;
  const complete = isKMKComplete(answer);

  function handleSelectOption(optionId) {
    if (disabled) return;

    setSelectedOptionId((current) => {
      return current === optionId ? null : optionId;
    });
  }

  function handleAssign(slot) {
    if (disabled || !selectedOptionId) return;

    if (answer[slot].length >= KMK_SLOT_LIMIT) {
      return;
    }

    const nextAnswer = assignKMKSlot(answer, slot, selectedOptionId);
    onChange(nextAnswer);
    setSelectedOptionId(null);
  }

  function handleRemove(slot, optionId) {
    if (disabled) return;

    const nextAnswer = removeOptionFromSlot(answer, slot, optionId);
    onChange(nextAnswer);
  }

  function handleClear(slot) {
    if (disabled) return;

    const nextAnswer = clearKMKSlot(answer, slot);
    onChange(nextAnswer);
  }

  function handleContinue() {
    if (disabled || !complete) return;

    if (onNext) {
      onNext();
    }
  }

  return (
    <section className="kmk-question">
      <div className="kmk-header">
        <h2 className="kmk-prompt">
          {question.prompt || question.question || question.title || "Kiss, Marry, Kill"}
        </h2>

        <p className="kmk-instructions">
          Tap an option, then assign it to Kiss, Marry, or Kill. Put exactly{" "}
          {KMK_SLOT_LIMIT} options in each box.
        </p>
      </div>

      <div className="kmk-options-panel">
        <p className="kmk-section-label">Options</p>

        <div className="kmk-options">
          {options.map((option) => {
            const assignedSlot = getKMKSlotForOption(answer, option.id);
            const isSelected = selectedOptionId === option.id;

            return (
              <button
                key={option.id}
                type="button"
                className={[
                  "kmk-option-card",
                  isSelected ? "kmk-option-card--selected" : "",
                  assignedSlot ? "kmk-option-card--assigned" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => handleSelectOption(option.id)}
                disabled={disabled}
                aria-pressed={isSelected}
              >
                {option.imageUrl ? (
                  <img
                    className="kmk-option-image"
                    src={option.imageUrl}
                    alt=""
                    loading="lazy"
                  />
                ) : null}

                <span className="kmk-option-label">{option.label}</span>

                {assignedSlot ? (
                  <span className="kmk-option-badge">
                    {SLOT_LABELS[assignedSlot]}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <div className="kmk-selection-panel" aria-live="polite">
        {selectedOption ? (
          <p>
            Selected: <strong>{selectedOption.label}</strong>
          </p>
        ) : (
          <p>Select one option above.</p>
        )}
      </div>

      <div className="kmk-slots">
        {KMK_SLOTS.map((slot) => {
          const assignedOptionIds = answer[slot];
          const slotIsFull = assignedOptionIds.length >= KMK_SLOT_LIMIT;

          return (
            <div key={slot} className={`kmk-slot-card kmk-slot-card--${slot}`}>
              <div className="kmk-slot-header">
                <h3>
                  <span aria-hidden="true">{SLOT_EMOJIS[slot]}</span>{" "}
                  {SLOT_LABELS[slot]}
                </h3>

                <span className="kmk-slot-count">
                  {assignedOptionIds.length}/{KMK_SLOT_LIMIT}
                </span>
              </div>

              <div className="kmk-slot-body">
                {assignedOptionIds.length > 0 ? (
                  assignedOptionIds.map((optionId) => {
                    const assignedOption = optionById.get(optionId);

                    return (
                      <button
                        key={optionId}
                        type="button"
                        className="kmk-assigned-chip"
                        onClick={() => handleRemove(slot, optionId)}
                        disabled={disabled}
                      >
                        {assignedOption?.label || optionId}
                        <span aria-hidden="true"> ×</span>
                      </button>
                    );
                  })
                ) : (
                  <span className="kmk-empty-slot">No choices yet</span>
                )}
              </div>

              <div className="kmk-slot-actions">
                <button
                  type="button"
                  className="kmk-assign-button"
                  onClick={() => handleAssign(slot)}
                  disabled={disabled || !selectedOptionId || slotIsFull}
                >
                  {slotIsFull
                    ? "Full"
                    : `Assign to ${SLOT_LABELS[slot]}`}
                </button>

                {assignedOptionIds.length > 0 ? (
                  <button
                    type="button"
                    className="kmk-clear-button"
                    onClick={() => handleClear(slot)}
                    disabled={disabled}
                  >
                    Clear
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {onNext ? (
        <button
          type="button"
          className="kmk-submit-button"
          onClick={handleContinue}
          disabled={disabled || !complete}
        >
          Continue
        </button>
      ) : null}
    </section>
  );
}