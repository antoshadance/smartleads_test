"use client";

import { useCallback, type ChangeEvent } from "react";
import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { usePatchNodeData } from "./usePatchNodeData";

type ActionFlowNode = Node<{ label?: string }>;

export default function ActionNode({ id, data }: NodeProps<ActionFlowNode>) {
  const patch = usePatchNodeData(id);
  const label = data?.label ?? "";

  const onChange = useCallback(
    (e: ChangeEvent<HTMLTextAreaElement>) => {
      patch({label: e.target.value});
      const el = e.target;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    },
    [patch]
  );

  return (
    <div className="min-w-[148px] rounded-lg border border-primary bg-card px-3 py-2.5 text-sm shadow-sm">
      <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        Действие
      </div>
      <textarea
        className="nodrag  placeholder:text-muted-foreground max-h-40 min-h-11 w-full resize-none bg-transparent text-sm leading-snug font-medium text-card-foreground outline-none focus:outline-none"
        value={label}
        placeholder=". . ."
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
        className="size-2.5! border-2! border-primary! bg-background!"
      />
    </div>
  );
}
