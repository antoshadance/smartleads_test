"use client";

import { useMemo, useRef, useState } from "react";
import type { FlowEdge, FlowNode, FlowNodeType, Scenario } from "@/types/flow";

interface FlowEditorProps {
  scenario: Scenario | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
  onRetry: () => void;
  onChange: (next: Scenario) => void;
  onSave: () => void;
}

const NODE_WIDTH = 170;
const NODE_HEIGHT = 74;

export function FlowEditor({
  scenario,
  loading,
  saving,
  error,
  onRetry,
  onChange,
  onSave,
}: FlowEditorProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [connectFromId, setConnectFromId] = useState<string | null>(null);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);

  const nodeMap = useMemo(() => {
    return new Map((scenario?.nodes ?? []).map((node) => [node.id, node]));
  }, [scenario?.nodes]);

  const updateNodes = (nextNodes: FlowNode[]) => {
    if (!scenario) {
      return;
    }
    onChange({ ...scenario, nodes: nextNodes });
  };

  const updateEdges = (nextEdges: FlowEdge[]) => {
    if (!scenario) {
      return;
    }
    onChange({ ...scenario, edges: nextEdges });
  };

  const addNode = (type: FlowNodeType) => {
    if (!scenario) {
      return;
    }
    const id = `node-${Date.now()}`;
    const defaultTitle = type === "action" ? "Действие" : "Условие";
    updateNodes([
      ...scenario.nodes,
      { id, type, title: defaultTitle, x: 120, y: 120 + scenario.nodes.length * 30 },
    ]);
  };

  const removeNode = (id: string) => {
    if (!scenario) {
      return;
    }
    const nextNodes = scenario.nodes.filter((node) => node.id !== id);
    const nextEdges = scenario.edges.filter((edge) => edge.from !== id && edge.to !== id);
    onChange({ ...scenario, nodes: nextNodes, edges: nextEdges });
    if (connectFromId === id) {
      setConnectFromId(null);
    }
  };

  const removeEdge = (edgeId: string) => {
    if (!scenario) {
      return;
    }
    updateEdges(scenario.edges.filter((edge) => edge.id !== edgeId));
  };

  const startConnect = (nodeId: string) => {
    if (!scenario) {
      return;
    }
    if (!connectFromId) {
      setConnectFromId(nodeId);
      return;
    }

    const from = connectFromId;
    const to = nodeId;
    setConnectFromId(null);

    if (from === to) {
      return;
    }

    const duplicate = scenario.edges.some((edge) => edge.from === from && edge.to === to);
    if (duplicate) {
      return;
    }

    updateEdges([...scenario.edges, { id: `edge-${Date.now()}`, from, to }]);
  };

  const onMouseDownNode = (
    event: React.MouseEvent<HTMLDivElement>,
    nodeId: string,
  ) => {
    event.preventDefault();
    if (!scenario || !canvasRef.current) {
      return;
    }

    const node = nodeMap.get(nodeId);
    if (!node) {
      return;
    }

    setDraggingNodeId(nodeId);

    const canvasRect = canvasRef.current.getBoundingClientRect();
    const shiftX = event.clientX - (canvasRect.left + node.x);
    const shiftY = event.clientY - (canvasRect.top + node.y);

    const onMove = (moveEvent: MouseEvent) => {
      const x = moveEvent.clientX - canvasRect.left - shiftX;
      const y = moveEvent.clientY - canvasRect.top - shiftY;
      const clampedX = Math.max(0, Math.min(2000 - NODE_WIDTH, x));
      const clampedY = Math.max(0, Math.min(1200 - NODE_HEIGHT, y));

      const nextNodes = scenario.nodes.map((item) =>
        item.id === nodeId ? { ...item, x: clampedX, y: clampedY } : item,
      );
      updateNodes(nextNodes);
    };

    const onUp = () => {
      setDraggingNodeId(null);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  if (loading) {
    return <section className="flex flex-1 items-center justify-center">Загрузка сценария...</section>;
  }

  if (error) {
    return (
      <section className="flex flex-1 items-center justify-center">
        <div className="rounded-md border border-red-300 bg-red-50 p-3 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          <p>{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 rounded border border-current px-2 py-1"
          >
            Повторить
          </button>
        </div>
      </section>
    );
  }

  if (!scenario) {
    return (
      <section className="flex flex-1 items-center justify-center text-zinc-500">
        Выберите сценарий слева или создайте новый.
      </section>
    );
  }

  return (
    <section className="flex flex-1 flex-col">
      <header className="flex flex-wrap items-center gap-2 border-b border-zinc-200 p-3 dark:border-zinc-800">
        <h1 className="mr-2 text-lg font-semibold">{scenario.name}</h1>
        <button
          type="button"
          className="rounded border border-zinc-300 px-3 py-1 text-sm dark:border-zinc-700"
          onClick={() => addNode("action")}
        >
          + Действие
        </button>
        <button
          type="button"
          className="rounded border border-zinc-300 px-3 py-1 text-sm dark:border-zinc-700"
          onClick={() => addNode("condition")}
        >
          + Условие
        </button>
        <button
          type="button"
          className="rounded bg-black px-3 py-1 text-sm text-white disabled:opacity-50 dark:bg-zinc-200 dark:text-black"
          onClick={onSave}
          disabled={saving}
        >
          {saving ? "Сохранение..." : "Сохранить"}
        </button>
        <p className="text-sm text-zinc-500">
          {connectFromId
            ? "Выберите второй узел для связи"
            : "Нажмите на узел, чтобы начать связь"}
        </p>
      </header>

      <div className="relative flex-1 overflow-auto bg-zinc-50 dark:bg-zinc-900/40">
        <div ref={canvasRef} className="relative h-[1200px] w-[2000px]">
          <svg className="pointer-events-none absolute inset-0 h-full w-full">
            {scenario.edges.map((edge) => {
              const from = nodeMap.get(edge.from);
              const to = nodeMap.get(edge.to);
              if (!from || !to) {
                return null;
              }
              const x1 = from.x + NODE_WIDTH;
              const y1 = from.y + NODE_HEIGHT / 2;
              const x2 = to.x;
              const y2 = to.y + NODE_HEIGHT / 2;
              return (
                <g key={edge.id}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#7c7c7c" strokeWidth={2} />
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="transparent"
                    strokeWidth={12}
                    className="pointer-events-auto cursor-pointer"
                    onClick={() => removeEdge(edge.id)}
                  />
                </g>
              );
            })}
          </svg>

          {scenario.nodes.map((node) => {
            const isConnectSource = connectFromId === node.id;
            return (
              <div
                key={node.id}
                className={[
                  "absolute rounded-md border bg-white p-2 shadow-sm dark:bg-zinc-950",
                  isConnectSource
                    ? "border-blue-500 ring-2 ring-blue-300 dark:border-blue-400"
                    : "border-zinc-300 dark:border-zinc-700",
                  draggingNodeId === node.id ? "cursor-grabbing" : "cursor-grab",
                ].join(" ")}
                style={{ left: node.x, top: node.y, width: NODE_WIDTH, height: NODE_HEIGHT }}
                onMouseDown={(event) => onMouseDownNode(event, node.id)}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs capitalize dark:bg-zinc-800">
                    {node.type}
                  </span>
                  <button
                    type="button"
                    className="text-xs text-red-600"
                    onClick={(event) => {
                      event.stopPropagation();
                      removeNode(node.id);
                    }}
                  >
                    Удалить
                  </button>
                </div>
                <button
                  type="button"
                  className="w-full truncate text-left text-sm font-medium"
                  onClick={(event) => {
                    event.stopPropagation();
                    startConnect(node.id);
                  }}
                >
                  {node.title}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
