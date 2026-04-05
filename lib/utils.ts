import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function mockDelay(): Promise<void> {
  const ms = 300 + Math.random() * 200;
  return new Promise((res)=>setTimeout(res,ms))
}

export function initLocalStorage(): void {
  if (typeof window === 'undefined') return;
  const value = localStorage.getItem("scenarios");
  if (!value) {
    localStorage.setItem("scenarios", JSON.stringify([]));
  }
  return 
}