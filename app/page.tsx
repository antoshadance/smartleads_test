"use client";

import { useEffect, useState } from "react";
import { FlowEditor } from "@/components/scenarios/flow-editor";
import { ScenarioList } from "@/components/scenarios/scenario-list";
import {
  createScenario,
  getScenarioById,
  listScenarios,
  saveScenario,
} from "@/lib/mock-scenarios-api";
import type { Scenario, ScenarioSummary } from "@/types/flow";

export default function Home() {
  const [scenarioList, setScenarioList] = useState<ScenarioSummary[]>([]);
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [activeScenario, setActiveScenario] = useState<Scenario | null>(null);

  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [scenarioLoading, setScenarioLoading] = useState(false);
  const [scenarioError, setScenarioError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [creating, setCreating] = useState(false);

  const loadList = async () => {
    setListLoading(true);
    setListError(null);
    try {
      const nextList = await listScenarios();
      setScenarioList(nextList);
      if (!activeScenarioId && nextList.length > 0) {
        setActiveScenarioId(nextList[0].id);
      }
    } catch (error) {
      setListError(error instanceof Error ? error.message : "Не удалось загрузить список");
    } finally {
      setListLoading(false);
    }
  };

  const loadScenario = async (id: string) => {
    setScenarioLoading(true);
    setScenarioError(null);
    try {
      const scenario = await getScenarioById(id);
      setActiveScenario(scenario);
    } catch (error) {
      setScenarioError(error instanceof Error ? error.message : "Не удалось загрузить сценарий");
    } finally {
      setScenarioLoading(false);
    }
  };

  useEffect(() => {
    void loadList();
  }, []);

  useEffect(() => {
    if (!activeScenarioId) {
      return;
    }
    void loadScenario(activeScenarioId);
  }, [activeScenarioId]);

  const onCreate = async () => {
    setCreating(true);
    try {
      const created = await createScenario();
      await loadList();
      setActiveScenarioId(created.id);
    } catch (error) {
      setListError(error instanceof Error ? error.message : "Не удалось создать сценарий");
    } finally {
      setCreating(false);
    }
  };

  const onSave = async () => {
    if (!activeScenario) {
      return;
    }
    setSaving(true);
    setScenarioError(null);
    try {
      const saved = await saveScenario(activeScenario);
      setActiveScenario(saved);
      await loadList();
    } catch (error) {
      setScenarioError(error instanceof Error ? error.message : "Ошибка сохранения");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col bg-zinc-100 text-zinc-900 dark:bg-black dark:text-zinc-100">
      <div className="flex flex-1">
        <ScenarioList
          items={scenarioList}
          activeId={activeScenarioId}
          loading={listLoading}
          creating={creating}
          error={listError}
          onRetry={() => void loadList()}
          onCreate={() => void onCreate()}
          onSelect={setActiveScenarioId}
        />
        <FlowEditor
          scenario={activeScenario}
          loading={scenarioLoading}
          saving={saving}
          error={scenarioError}
          onRetry={() => {
            if (activeScenarioId) {
              void loadScenario(activeScenarioId);
            }
          }}
          onChange={setActiveScenario}
          onSave={() => void onSave()}
        />
      </div>
    </main>
  );
}
