import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

function normalizeOptions(options) {
  return options.map((option) =>
    typeof option === "string" ? { label: option, value: option } : option,
  );
}

export default function CustomSelect({ className = "", icon: Icon, label, onChange, options, value }) {
  const normalizedOptions = normalizeOptions(options);
  const generatedId = useId().replaceAll(":", "");
  const labelId = `${generatedId}-label`;
  const selectedIndex = Math.max(
    normalizedOptions.findIndex((option) => option.value === value),
    0,
  );
  const selectedOption = normalizedOptions[selectedIndex] || normalizedOptions[0];
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef(null);
  const triggerRef = useRef(null);
  const optionRefs = useRef([]);

  useEffect(() => {
    function handlePointerDown(event) {
      if (!selectRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleFocusIn(event) {
      if (!selectRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function focusOption(index) {
    window.setTimeout(() => optionRefs.current[index]?.focus(), 0);
  }

  function openAndFocus(index) {
    setIsOpen(true);
    focusOption(index);
  }

  function chooseOption(optionValue) {
    onChange(optionValue);
    setIsOpen(false);
    triggerRef.current?.focus();
  }

  function handleTriggerKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openAndFocus(Math.min(selectedIndex + 1, normalizedOptions.length - 1));
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      openAndFocus(Math.max(selectedIndex - 1, 0));
    }
  }

  function handleOptionKeyDown(event, index) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      optionRefs.current[Math.min(index + 1, normalizedOptions.length - 1)]?.focus();
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      optionRefs.current[Math.max(index - 1, 0)]?.focus();
    }

    if (event.key === "Home") {
      event.preventDefault();
      optionRefs.current[0]?.focus();
    }

    if (event.key === "End") {
      event.preventDefault();
      optionRefs.current[normalizedOptions.length - 1]?.focus();
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
    }
  }

  return (
    <div className={`field custom-select-field ${className}${isOpen ? " open" : ""}`.trim()} ref={selectRef}>
      <span id={labelId}>{label}</span>
      <div className={`filter-control select-control custom-select-control${isOpen ? " open" : ""}`}>
        {Icon ? <Icon aria-hidden="true" /> : null}
        <button
          type="button"
          className="select-trigger"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-labelledby={labelId}
          onClick={() => setIsOpen((currentValue) => !currentValue)}
          onKeyDown={handleTriggerKeyDown}
          ref={triggerRef}
        >
          <span>{selectedOption?.label}</span>
        </button>
        <ChevronDown aria-hidden="true" className="select-chevron" />
      </div>

      {isOpen ? (
        <div className="option-menu" role="listbox" aria-labelledby={labelId}>
          {normalizedOptions.map((option, index) => {
            const isSelected = option.value === selectedOption?.value;

            return (
              <button
                type="button"
                className={`option-item${isSelected ? " active" : ""}`}
                role="option"
                aria-selected={isSelected}
                onClick={() => chooseOption(option.value)}
                onKeyDown={(event) => handleOptionKeyDown(event, index)}
                key={option.value}
                ref={(element) => {
                  optionRefs.current[index] = element;
                }}
              >
                <span>{option.label}</span>
                {isSelected ? <Check aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
