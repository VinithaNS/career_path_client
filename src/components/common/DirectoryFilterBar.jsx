import { useState } from "react";
import { ChevronDown, ChevronUp, RefreshCw, Search, X } from "lucide-react";

const normalizeOption = (item) => {
  if (typeof item === "string") {
    return { value: item, label: item, count: undefined };
  }
  return {
    value: item?.value ?? item?.id ?? item?.name ?? "",
    label: item?.label ?? item?.name ?? String(item?.value ?? ""),
    count: item?.count
  };
};

const DirectoryFilterBar = ({
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search...",
  searching = false,
  options = [],
  activeValue = "All",
  onSelectOption,
  toggles = [],
  hasActiveFilters = false,
  onReset,
  maxVisibleOptions = 10
}) => {
  const [expanded, setExpanded] = useState(false);
  const normalizedOptions = options.map(normalizeOption);
  const shouldCollapse =
    normalizedOptions.length > maxVisibleOptions && !expanded;

  let displayedOptions = normalizedOptions;
  if (shouldCollapse) {
    const sliced = normalizedOptions.slice(0, maxVisibleOptions);
    const activeItem = normalizedOptions.find((o) => o.value === activeValue);
    if (activeItem && !sliced.some((o) => o.value === activeValue)) {
      displayedOptions = [...sliced, activeItem];
    } else {
      displayedOptions = sliced;
    }
  }

  return (
    <div className="cp-filter-bar">
      <div className="cp-filter-top">
        <div className="cp-search-field">
          <Search size={18} className="cp-search-ico" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder={searchPlaceholder}
          />
          {searching && (
            <RefreshCw size={16} className="spin text-fuchsia-600 shrink-0" />
          )}
          {searchValue && (
            <button
              type="button"
              className="cp-clear-btn"
              aria-label="Clear search"
              onClick={() => onSearchChange?.("")}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {(toggles.length > 0 || hasActiveFilters) && (
          <div className="cp-filter-actions">
            {toggles.map((toggle) => {
              const Icon = toggle.icon;
              return (
                <button
                  key={toggle.key || toggle.label}
                  type="button"
                  onClick={toggle.onClick}
                  className={`cp-toggle-pill ${toggle.active ? "active" : ""}`}
                >
                  {Icon && <Icon size={16} />}
                  <span>{toggle.label}</span>
                </button>
              );
            })}

            {hasActiveFilters && onReset && (
              <button
                type="button"
                className="cp-reset-chip"
                onClick={onReset}
              >
                Reset Filters
              </button>
            )}
          </div>
        )}
      </div>

      {normalizedOptions.length > 0 && (
        <div className="cp-filter-pills-row">
          {displayedOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`cp-filter-pill ${
                activeValue === opt.value ? "active" : ""
              }`}
              onClick={() => onSelectOption?.(opt.value)}
            >
              <span>{opt.label}</span>
              {typeof opt.count === "number" && (
                <span className="cp-filter-pill-count">{opt.count}</span>
              )}
            </button>
          ))}

          {normalizedOptions.length > maxVisibleOptions && (
            <button
              type="button"
              className="cp-filter-pill"
              onClick={() => setExpanded((prev) => !prev)}
            >
              <span>
                {expanded
                  ? "Show Less"
                  : `+${normalizedOptions.length - maxVisibleOptions} More`}
              </span>
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default DirectoryFilterBar;
