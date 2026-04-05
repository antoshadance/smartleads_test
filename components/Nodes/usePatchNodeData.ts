"use client";

import { useCallback } from "react";
import { useReactFlow } from "@xyflow/react";

export function usePatchNodeData(nodeId: string) {
  const { setNodes } = useReactFlow();

  return useCallback(
    
    (patch: Record<string, unknown>) => {
      setNodes((nodes) =>
        nodes.map((n) =>
          n.id === nodeId
            ? { ...n, data: { ...(n.data ?? {}), ...patch }}
            
            : n
        )
      );
    },
    [nodeId, setNodes]
  );
}
