"use client";

import type { ScenarioSummary } from "@/types/flow";

interface ScenarioListProps {
  items: ScenarioSummary[];
  activeId: string | null;
  loading: boolean;
  creating: boolean;
  error: string | null;
  onRetry: () => void;
  onCreate: () => void;
  onSelect: (id: string) => void;
}

function formatDate(value: string) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

export function ScenarioList({
  items,
  activeId,
  loading,
  creating,
  error,
  onRetry,
  onCreate,
  onSelect,
}: ScenarioListProps) {
  return (
    <aside className="w-full max-w-xs border-r border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold">Сценарии</h2>
        <button
          type="button"
          className="rounded-md bg-black px-3 py-1.5 text-sm text-white disabled:opacity-50 dark:bg-zinc-200 dark:text-black"
          onClick={onCreate}
          disabled={creating}
        >
          {creating ? "Создание..." : "Создать новый"}
        </button>
      </div>

      {loading && <p className="text-sm text-zinc-500">Загрузка списка...</p>}

      {error && (
        <div className="rounded-md border border-red-300 bg-red-50 p-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          <p>{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 rounded border border-current px-2 py-1"
          >
            Повторить
          </button>
        </div>
      )}

      {!loading && !error && (
        <ul className="space-y-2">
          {items.map((scenario) => {
            const isActive = scenario.id === activeId;
            return (
              <li key={scenario.id}>
                <button
                  type="button"
                  onClick={() => onSelect(scenario.id)}
                  className={[
                    "w-full rounded-md border p-3 text-left transition",
                    isActive
                      ? "border-blue-500 bg-blue-50 dark:border-blue-400 dark:bg-blue-950/40"
                      : "border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900",
                  ].join(" ")}
                >
                  <p className="truncate font-medium">{scenario.name}</p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Обновлено: {formatDate(scenario.updatedAt)}
                  </p>
                </button>
              </li>
            );
          })}
          {items.length === 0 && (
            <li className="text-sm text-zinc-500">Пока нет сценариев.</li>
          )}
        </ul>
      )}
    </aside>
  );
}
