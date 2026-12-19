import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { SearchIcon } from "./icons";

export interface ComboboxOption {
  value: string;
  label: string;
  description?: ReactNode;
  leading?: ReactNode;
}

export interface ComboboxProps {
  id?: string;
  label: string;
  hideLabel?: boolean;
  placeholder?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: ComboboxOption[];
  onSelect: (option: ComboboxOption) => void;
  onSubmit?: (value: string) => void;
  loading?: boolean;
  emptyMessage?: string;
  suppressEmptyPopup?: boolean;
  autoFocus?: boolean;
  className?: string;
  inputClassName?: string;
  showSearchIcon?: boolean;
}

export function Combobox({
  id,
  label,
  hideLabel = false,
  placeholder,
  value,
  onValueChange,
  options,
  onSelect,
  onSubmit,
  loading = false,
  emptyMessage = "No matches found.",
  suppressEmptyPopup = false,
  autoFocus = false,
  className,
  inputClassName,
  showSearchIcon = true,
}: ComboboxProps) {
  const generatedId = useId();
  const baseId = id ?? generatedId;
  const inputId = `${baseId}-input`;
  const labelId = `${baseId}-label`;
  const listboxId = `${baseId}-listbox`;
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const listboxRef = useRef<HTMLUListElement>(null);

  const optionId = (index: number) => `${baseId}-option-${index}`;
  const expanded =
    open &&
    (options.length > 0 ||
      loading ||
      (value.trim().length > 0 && !suppressEmptyPopup));
  const activeOption = activeIndex >= 0 ? options[activeIndex] : undefined;

  useEffect(() => {
    if (!expanded || activeIndex < 0) return;
    const activeElement = document.getElementById(`${baseId}-option-${activeIndex}`);
    if (activeElement && typeof activeElement.scrollIntoView === "function") {
      activeElement.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex, baseId, expanded]);

  const statusMessage = useMemo(() => {
    if (loading) return "Loading suggestions";
    if (options.length === 0) return emptyMessage;
    return `${options.length} suggestions available`;
  }, [loading, options.length, emptyMessage]);

  function close() {
    setOpen(false);
    setActiveIndex(-1);
  }

  function selectOption(option: ComboboxOption) {
    onSelect(option);
    close();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        setOpen(true);
        if (options.length === 0) return;
        setActiveIndex((current) => (current + 1) % options.length);
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        setOpen(true);
        if (options.length === 0) return;
        setActiveIndex((current) =>
          current <= 0 ? options.length - 1 : current - 1,
        );
        break;
      }
      case "Home": {
        if (!expanded) break;
        event.preventDefault();
        setActiveIndex(0);
        break;
      }
      case "End": {
        if (!expanded) break;
        event.preventDefault();
        setActiveIndex(options.length - 1);
        break;
      }
      case "Enter": {
        event.preventDefault();
        if (activeOption) {
          selectOption(activeOption);
        } else if (onSubmit && value.trim()) {
          onSubmit(value.trim());
          close();
        }
        break;
      }
      case "Escape": {
        if (expanded) {
          event.preventDefault();
          close();
        }
        break;
      }
      case "Tab": {
        close();
        break;
      }
      default:
        break;
    }
  }

  return (
    <div className={cn("relative", className)}>
      <label
        id={labelId}
        htmlFor={inputId}
        className={cn("mono-label mb-1.5 block text-secondary", hideLabel && "sr-only")}
      >
        {label}
      </label>
      <div className="relative">
        {showSearchIcon ? (
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
        ) : null}
        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={expanded}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            expanded && activeIndex >= 0 ? optionId(activeIndex) : undefined
          }
          aria-labelledby={labelId}
          autoComplete="off"
          spellCheck={false}
          autoFocus={autoFocus}
          placeholder={placeholder}
          value={value}
          onChange={(event) => {
            onValueChange(event.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => close()}
          onKeyDown={handleKeyDown}
          className={cn(
            "h-9 w-full rounded-control border border-strong bg-surface-subtle pr-3 text-sm text-primary placeholder:text-muted transition-colors duration-150 ease-standard hover:border-muted focus:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
            showSearchIcon ? "pl-9" : "pl-3",
            inputClassName,
          )}
        />
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {open ? statusMessage : ""}
      </span>

      {expanded ? (
        <ul
          ref={listboxRef}
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          onMouseDown={(event) => event.preventDefault()}
          className="absolute z-30 mt-1 max-h-72 w-full overflow-y-auto rounded-card border border-strong bg-surface-overlay p-1 shadow-overlay"
        >
          {loading && options.length === 0 ? (
            <li role="presentation" className="px-3 py-2 text-sm text-muted">
              Searching…
            </li>
          ) : null}
          {!loading && options.length === 0 ? (
            <li role="presentation" className="px-3 py-2 text-sm text-muted">
              {emptyMessage}
            </li>
          ) : null}
          {options.map((option, index) => (
            <li
              key={`${option.value}-${index}`}
              id={optionId(index)}
              role="option"
              aria-selected={index === activeIndex}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => selectOption(option)}
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-none px-2.5 py-1.5 text-sm",
                index === activeIndex
                  ? "bg-accent-surface text-accent"
                  : "text-primary hover:bg-surface-hover",
              )}
            >
              {option.leading ? (
                <span className="shrink-0">{option.leading}</span>
              ) : null}
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate font-medium">{option.label}</span>
                {option.description ? (
                  <span className="truncate font-mono text-2xs tracking-wide text-muted">
                    {option.description}
                  </span>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
