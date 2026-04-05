"use client";

import { useCallback, type ChangeEvent } from "react";
import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { usePatchNodeData } from "./usePatchNodeData";

type ConditionFlowNode = Node<{ label?: string }>;

export default function ConditionNode({ id, data }: NodeProps<ConditionFlowNode>) {
  const patch = usePatchNodeData(id);
  const label = data?.label ?? "";

  const onChange = useCallback(
    (e: ChangeEvent<HTMLTextAreaElement>) => {
      patch({ label: e.target.value });
      const el = e.target;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    },
    [patch]
  );

  return (
    <div className="relative min-w-[160px] rounded-md border border-primary bg-amber-50/90 px-3 py-2.5 text-sm shadow-sm dark:bg-amber-950/40">
      <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        Условие
      </div>
      <textarea
        className="nodrag nopan placeholder:text-muted-foreground max-h-40 min-h-11 w-full resize-none bg-transparent text-sm leading-snug font-medium text-card-foreground outline-none focus:outline-none"
        value={label}
        placeholder="Текст условия"
        rows={2}
        onChange={onChange}
      />
      <Handle
        type="target"
        position={Position.Top}
        className="size-2.5! border-2! border-primary! bg-background!"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="yes"
        className="size-2.5! border-2! border-primary! bg-background!"
        style={{ left: "25%" }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="no"
        className="size-2.5! border-2! border-primary! bg-background!"
        style={{ left: "75%" }}
      />
      <span className="pointer-events-none absolute bottom-1 left-[22%] text-[9px] text-muted-foreground">
        да
      </span>
      <span className="pointer-events-none absolute bottom-1 left-[66%] text-[9px] text-muted-foreground">
        нет
      </span>
    </div>
  );
}
