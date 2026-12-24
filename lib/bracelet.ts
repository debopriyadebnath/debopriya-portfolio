"use client";

import { useSyncExternalStore } from "react";
import { allCharms, projects, type CharmId } from "./charms";

type State = { collected: CharmId[]; project: CharmId };

const KEY = "debopriya-bracelet";
const initial: State = { collected: [], project: projects[0].id };
const listeners = new Set<() => void>();
let state = initial;
let loaded = false;

function set(next: Partial<State>) {
  state = { ...state, ...next };
  try {
    localStorage.setItem(KEY, JSON.stringify(state.collected));
  } catch {
    // Private windows can refuse storage. The bracelet still works for this visit.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!loaded) {
    loaded = true;
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(saved)) state = { ...state, collected: allCharms.filter((id) => saved.includes(id)) };
    } catch {
      // Nothing usable saved.
    }
    queueMicrotask(() => listeners.forEach((notify) => notify()));
  }
  return () => {
    listeners.delete(listener);
  };
}

export const useBracelet = () => useSyncExternalStore(subscribe, () => state, () => initial);

export const clip = (id: CharmId) => {
  if (!state.collected.includes(id)) set({ collected: [...state.collected, id] });
};
export const unclip = (id: CharmId) => set({ collected: state.collected.filter((charm) => charm !== id) });
export const clipAll = () => set({ collected: [...allCharms] });
export const clearBracelet = () => set({ collected: [] });
export const chooseProject = (project: CharmId) => set({ project });

export const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
