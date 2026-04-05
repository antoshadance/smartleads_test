"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Flow from "@/components/Flow";
import { useCallback, useEffect, useState } from "react";
import type { Edge, Node } from "@xyflow/react";
import { Scenario } from "@/types/Scenario";
import ScenarioCard from "@/components/ScenarioCard";
import ScenarioDetailsDialog from "@/components/ScenarioDetailsDialog";
import { initLocalStorage, mockDelay } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {

  const [loading, setLoading] = useState(false);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [activeScenario, setActiveScenario] = useState<Scenario | null>(null);
  const [detailsScenarioId, setDetailsScenarioId] = useState<string | null>(null);

  const detailsScenario =
    detailsScenarioId == null
      ? null
      : (scenarios.find((s) => s.id === detailsScenarioId) ?? null);


  useEffect(() => {
    setLoading(true);
    mockDelay().then(() => {
      if (window?.localStorage?.getItem("scenarios")) {
        const loaded = JSON.parse(
          window?.localStorage?.getItem("scenarios") || "[]"
        ) as Scenario[];
        setScenarios(loaded);
      } else {
        initLocalStorage();
      }
    }).finally(()=>{setLoading(false)});
  }, []);

  useEffect(() => {
    if (
      detailsScenarioId != null &&
      !scenarios.some((s) => s.id === detailsScenarioId)
    ) {
      setDetailsScenarioId(null);
    }
  }, [scenarios, detailsScenarioId]);

  function addScenario() {
    console.log(scenarios)
    let newScenario: Scenario = {
      id: crypto.randomUUID(),
      name: "Scenario " + (scenarios.length + 1).toString(),
      date: new Date().toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      nodes: [],
      edges: [],
    }
    setScenarios([...scenarios, newScenario]);
    localStorage.setItem("scenarios", JSON.stringify([...scenarios, newScenario]));
    setActiveScenario(newScenario);
  }

  function deleteScenario(id: string) {
    let newScenarios = scenarios.filter((e) => e.id !== id);
    setScenarios(newScenarios);
    localStorage.setItem("scenarios", JSON.stringify(newScenarios));
  }

  function saveScenarioName(id: string, name: string) {
    setScenarios((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, name } : e));
      localStorage.setItem("scenarios", JSON.stringify(next));
      return next;
    });
    setActiveScenario((cur) => (cur?.id === id ? { ...cur, name } : cur));
  }

  const persistFlowGraph = useCallback((id: string, nodes: Node[], edges: Edge[]) => {
    const date = new Date().toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    setScenarios((prev) => {
      const next = prev.map((s) =>
        s.id === id ? { ...s, nodes, edges, date } : s
      );
      localStorage.setItem("scenarios", JSON.stringify(next));
      return next;
    });
    setActiveScenario((cur) =>
      cur?.id === id ? { ...cur, nodes, edges, date } : cur
    );
  }, []);

  const persistActiveFlow = useCallback(
    (nodes: Node[], edges: Edge[]) => {
      if (activeScenario == null) return;
      persistFlowGraph(activeScenario.id, nodes, edges);
    },
    [activeScenario, persistFlowGraph]
  );



  return (
    <main className="bg-background text-foreground w-full h-screen flex">

      {/*Sidebar*/}
      <div className="w-64 p-4 border-r flex flex-col gap-4">
        <div className="flex gap-8 items-center">
          <h2 className="text-2xl font-semibold">Сценарии</h2>
          <Button variant="default" className="flex-1 hover:bg-primary/90" onClick={() => addScenario()}>
            <Plus />
          </Button>
        </div>
        <div className="h-0.25 bg-accent w-full"/>

        <div className="flex flex-col gap-4 overflow-y-auto">
          {loading ? 
          <>
            <Skeleton className="w-full h-24 rounded-lg"/>
            <Skeleton className="w-full h-24 rounded-lg"/>
            <Skeleton className="w-full h-24 rounded-lg"/>
          </>
          : scenarios.map((e) => (
            <ScenarioCard
              key={e.id}
              scenario={e}
              selected={e.id === activeScenario?.id}
              onSelect={() => setActiveScenario(e)}
              onDelete={() => deleteScenario(e.id)}
              onRename={() => setDetailsScenarioId(e.id)}
            />
          ))}
        </div>
      </div>

      <ScenarioDetailsDialog
        scenario={detailsScenario}
        open={detailsScenarioId != null && detailsScenario != null}
        onOpenChange={(open) => !open && setDetailsScenarioId(null)}
        onSaveName={saveScenarioName}
      />

      {/*Content*/}
      <div className="flex-1 min-h-0 text-secondary">
        {activeScenario ? (
          <Flow
            key={activeScenario.id}
            name={activeScenario.name}
            date={activeScenario.date}
            initialNodes={activeScenario.nodes}
            initialEdges={activeScenario.edges}
            onPersist={persistActiveFlow}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <p>Выберите сценарий слева или <span className="text-primary cursor-pointer underline" onClick={() => addScenario()}> создайте новый</span></p>
          </div>
        )}
      </div>
    </main>
  )
}