"use client";

import { useEffect, useState } from "react";
import type { Scenario } from "@/types/Scenario";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ScenarioDetailsDialogProps = {
  scenario: Scenario | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaveName: (id: string, name: string) => void;
};

export default function ScenarioDetailsDialog({
  scenario,
  open,
  onOpenChange,
  onSaveName,
}: ScenarioDetailsDialogProps) {
  const [name, setName] = useState("");

  useEffect(() => {
    if (scenario) setName(scenario.name);
  }, [scenario]);

  function handleSave() {
    const trimmed = name.trim();
    if (!scenario || !trimmed) return;
    onSaveName(scenario.id, trimmed);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-8">
        <DialogHeader>
          <DialogTitle>Сценарий</DialogTitle>
          <DialogDescription className="sr-only">
            Просмотр данных сценария и изменение названия
          </DialogDescription>
        </DialogHeader>
        {scenario ? (
          <div className="space-y-4 text-sm">
            <dl className="grid gap-2">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Обновлён</dt>
                <dd className="text-right text-foreground">{scenario.date}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Узлов</dt>
                <dd className="text-foreground">{scenario.nodes.length}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Связей</dt>
                <dd className="text-foreground">{scenario.edges.length}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">ID</dt>
                <dd className="max-w-48 font-mono text-xs text-foreground">
                  {scenario.id}
                </dd>
              </div>
            </dl>
            <div className="space-y-2">
              <label htmlFor="scenario-name" className="text-sm font-medium text-foreground">
                Название
              </label>
              <input
                id="scenario-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={cn(
                  "flex h-9 w-full rounded-lg border border-input bg-transparent px-3 py-1 text-sm text-foreground shadow-xs outline-none",
                  "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
                )}
                autoComplete="off"
              />
            </div>
          </div>
        ) : null}
        <DialogFooter className="border-0 bg-transparent  sm:justify-end">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Закрыть
          </Button>
          <Button type="button" onClick={handleSave} disabled={!name.trim()}>
            Сохранить
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
