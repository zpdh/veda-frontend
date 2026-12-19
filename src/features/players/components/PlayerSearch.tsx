import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Combobox, type ComboboxOption } from "../../../core/components/Combobox";
import { useDebouncedValue } from "../../../core/hooks/useDebouncedValue";
import { PLAYER_SEARCH_LIMIT } from "../../../core/lib/constants";
import { usePlayerSearch } from "../api/queries";

export interface PlayerSearchProps {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "plain";
  className?: string;
}

export function PlayerSearch({
  value,
  onValueChange,
  placeholder = "Search by player name",
  autoFocus = false,
  className,
}: PlayerSearchProps) {
  const navigate = useNavigate();
  const debounced = useDebouncedValue(value, 250);
  const query = debounced.trim();
  const { data, isFetching } = usePlayerSearch(query, PLAYER_SEARCH_LIMIT);

  const options = useMemo<ComboboxOption[]>(
    () =>
      (data?.players ?? []).map((name) => ({
        value: name,
        label: name,
      })),
    [data],
  );

  function navigateToPlayer(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    navigate(`/players/${encodeURIComponent(trimmed)}`);
  }

  return (
    <Combobox
      label="Search players"
      placeholder={placeholder}
      value={value}
      onValueChange={onValueChange}
      options={options}
      onSelect={(option) => navigateToPlayer(option.value)}
      onSubmit={navigateToPlayer}
      loading={query.length > 0 && isFetching}
      emptyMessage={query.length > 0 ? "No players found." : "Type a player name to search."}
      autoFocus={autoFocus}
      className={className}
    />
  );
}
