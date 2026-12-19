import { useMemo, useState } from "react";
import { Combobox, type ComboboxOption } from "../../../core/components/Combobox";
import {
  GLOBAL_BOARD_ID,
  GLOBAL_BOARD_LABEL,
} from "../../../core/lib/constants";
import type { LeaderboardObjective } from "../api/types";

export interface LeaderboardPickerProps {
  objectives: LeaderboardObjective[];
  category: string | null;
  onSelect: (objectiveId: string) => void;
  loading?: boolean;
  hideLabel?: boolean;
  className?: string;
}

function matchesQuery(text: string, query: string): boolean {
  return text.toLowerCase().includes(query.toLowerCase());
}

export function LeaderboardPicker({
  objectives,
  category,
  onSelect,
  loading = false,
  hideLabel = false,
  className,
}: LeaderboardPickerProps) {
  const [search, setSearch] = useState("");

  const options = useMemo<ComboboxOption[]>(() => {
    const query = search.trim();
    const result: ComboboxOption[] = [];

    if (!query || matchesQuery(GLOBAL_BOARD_LABEL, query) || matchesQuery("weight", query)) {
      result.push({
        value: GLOBAL_BOARD_ID,
        label: GLOBAL_BOARD_LABEL,
        description: "Overall Veda weight standings",
      });
    }

    const normalizedCategory = category?.trim().toLowerCase() ?? null;
    for (const objective of objectives) {
      if (
        normalizedCategory &&
        objective.category.trim().toLowerCase() !== normalizedCategory
      ) {
        continue;
      }
      if (
        query &&
        !matchesQuery(objective.displayName, query) &&
        !matchesQuery(objective.objective, query) &&
        !matchesQuery(objective.category, query)
      ) {
        continue;
      }
      result.push({
        value: objective.objective,
        label: objective.displayName,
        description: objective.weighted
          ? `${objective.category} · Weighted`
          : objective.category,
      });
    }

    return result;
  }, [objectives, category, search]);

  return (
    <Combobox
      label="Leaderboard"
      placeholder="Search objectives…"
      value={search}
      onValueChange={setSearch}
      options={options}
      onSelect={(option) => {
        setSearch("");
        onSelect(option.value);
      }}
      loading={loading}
      hideLabel={hideLabel}
      emptyMessage="No leaderboards match your search."
      className={className}
    />
  );
}
