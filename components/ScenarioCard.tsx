import { Scenario } from "@/types/Scenario";
import { Button } from "./ui/button";
import { Edit, Trash } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ScenarioCard(props: {
  scenario: Scenario;
  selected?: boolean;
  onSelect?: () => void;
  onDelete?: () => void;
  onRename?: () => void;
}) {
  const { name, date } = props.scenario;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => props.onSelect?.()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          props.onSelect?.();
        }
      }}
      className={cn(
        "flex h-full w-full cursor-pointer items-start justify-between gap-2 rounded-lg border bg-zinc-50 p-4 transition-colors",
        props.selected
          ? "border-primary"
          : "border-accent hover:bg-zinc-100"
      )}
    >
      <div className="flex flex-col gap-2">
        <h3 className="text-lg font-semibold">{name}</h3>
        <p className="text-sm text-muted-foreground">Обновлен:<br/>{date}</p>
      </div>
      <div className="flex flex-col gap-2">
        <Button
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            props.onRename?.();
          }}
        >
          <Edit />
        </Button>
        <Button
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            props.onDelete?.();
          }}
        >
          <Trash />
        </Button>
      </div>
    </div>
  )
}