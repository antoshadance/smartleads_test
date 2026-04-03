import type { Scenario, ScenarioSummary } from "@/types/flow";

const STORAGE_KEY = "scenarios.v1";

const seededScenarios: Scenario[] = [
  {
    id: "scenario-1",
    name: "Онбординг клиента",
    updatedAt: new Date().toISOString(),
    nodes: [
      { id: "n1", type: "action", title: "Приветствие", x: 80, y: 80 },
      { id: "n2", type: "condition", title: "Клиент подтвердил?", x: 350, y: 220 },
      { id: "n3", type: "action", title: "Создать аккаунт", x: 630, y: 80 },
    ],
    edges: [
      { id: "e1", from: "n1", to: "n2" },
      { id: "e2", from: "n2", to: "n3" },
    ],
  },
];

function waitRandomDelay() {
  const ms = 300 + Math.floor(Math.random() * 201);
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

function safeReadStorage(): Scenario[] {
  if (typeof window === "undefined") {
    return seededScenarios;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seededScenarios));
    return seededScenarios;
  }

  try {
    const parsed = JSON.parse(raw) as Scenario[];
    if (!Array.isArray(parsed)) {
      return seededScenarios;
    }
    return parsed;
  } catch {
    return seededScenarios;
  }
}

function writeStorage(scenarios: Scenario[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios));
}

function toSummary(scenario: Scenario): ScenarioSummary {
  return {
    id: scenario.id,
    name: scenario.name,
    updatedAt: scenario.updatedAt,
  };
}

export async function listScenarios(): Promise<ScenarioSummary[]> {
  await waitRandomDelay();
  return safeReadStorage()
    .slice()
    .sort((a, b) => (a.updatedAt > b.updatedAt ? -1 : 1))
    .map(toSummary);
}

export async function getScenarioById(id: string): Promise<Scenario> {
  await waitRandomDelay();
  const scenario = safeReadStorage().find((item) => item.id === id);
  if (!scenario) {
    throw new Error("Сценарий не найден");
  }
  return scenario;
}

export async function createScenario(): Promise<Scenario> {
  await waitRandomDelay();
  const now = new Date().toISOString();
  const newScenario: Scenario = {
    id: `scenario-${Date.now()}`,
    name: `Новый сценарий ${new Date().toLocaleTimeString()}`,
    updatedAt: now,
    nodes: [],
    edges: [],
  };

  const scenarios = safeReadStorage();
  const next = [newScenario, ...scenarios];
  writeStorage(next);
  return newScenario;
}

export async function saveScenario(nextScenario: Scenario): Promise<Scenario> {
  await waitRandomDelay();
  const scenarios = safeReadStorage();
  const exists = scenarios.some((scenario) => scenario.id === nextScenario.id);
  if (!exists) {
    throw new Error("Нельзя сохранить несуществующий сценарий");
  }

  const scenarioToSave: Scenario = {
    ...nextScenario,
    updatedAt: new Date().toISOString(),
  };

  const next = scenarios.map((scenario) =>
    scenario.id === nextScenario.id ? scenarioToSave : scenario,
  );
  writeStorage(next);
  return scenarioToSave;
}
