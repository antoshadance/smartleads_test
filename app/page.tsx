"use client";

import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="bg-background text-foreground w-full min-h-screen flex">
      <div className="w-64 p-4 border-r flex flex-col gap-4">
        <h2 className="text-2xl font-semibold">Сценарии</h2>
        <Button>Создать</Button>
      </div>
    </main>
  )
}