"use client";

import { useCallback } from 'react';
import { ReactFlow, addEdge, Background, Controls, Edge, useNodesState, useEdgesState } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { Connection, Node } from '@xyflow/react';
import ActionNode from './Nodes/ActionNode';
import { Button } from './ui/button';
import ConditionNode from './Nodes/ConditionNode';
export default function Flow(props: {
  name: string;
  date: string;
  initialNodes: Node[];
  initialEdges: Edge[];
  onPersist: (nodes: Node[], edges: Edge[]) => void;
}) {
  const nodeTypes = {
    action: ActionNode,
    condition: ConditionNode,
  };

  const [nodes, setNodes, onNodesChange] = useNodesState(props.initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(props.initialEdges);

  const onConnect = useCallback((connection: Connection) => {
    setEdges((eds) => addEdge({ ...connection, animated: true }, eds));
  }, [setEdges]);

  const addActionNode = useCallback(() => {
    const id = `n-${crypto.randomUUID()}`;
    setNodes((nds) => [
      ...nds,
      { id, type: 'action', position: { x: 0, y: 0 }, data: { label: id } },
    ]);
  }, [setNodes]);

  const addConditionNode = useCallback(() => {
    const id = `n-${crypto.randomUUID()}`;
    setNodes((nds) => [
      ...nds,
      { id, type: 'condition', position: { x: 0, y: 0 }, data: { label: id } },
    ]);
  }, [setNodes]);

  const saveScenario = useCallback(() => {
    props.onPersist(nodes, edges);
  }, [nodes, edges, props.onPersist]);

  return (
    <div style={{ width: '100%', height: '100%' }} className='flex flex-col relative'>
        <div className="w-full flex p-4 items-center gap-12 bg-white/10 backdrop-blur-[1px] absolute top-0 left-0 z-1 justify-between">
            <h3 className='text-xl font-semibold'>{props.name?props.name:'Untitled Flow'}</h3>
            <div className='flex gap-2 items-center self-end'>
            <Button variant="outline" className="w-32" onClick={() => addActionNode()}>+ Действие</Button>
            <Button variant="outline" className="w-32" onClick={() => addConditionNode()}>+ Условие</Button>
            </div>
            <Button variant="default" className="w-32 hover:bg-primary/90" onClick={() => saveScenario()}>Сохранить</Button>
        </div>
        <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            fitView
            style={{ backgroundColor: 'white' }}
            nodeTypes={nodeTypes}
        >
            <Background />
            <Controls/>
            <div className='absolute bottom-10 left-0 right-0 mx-auto rounded-lg w-fit h-fit bg-zinc-50 px-4 py-2 border text-muted-foreground shadow-sm text-sm z-999'>
              <button
              onClick={() => {console.log("NODES:",nodes);
                console.log("EDGES:",edges)}
              }
              >LOG</button>
            </div>
        </ReactFlow>
    </div>
  );
}