import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ModuleId } from "../data/modules";
import type { LinkId } from "../data/links";

/**
 * One running scenario at a time reports here: which module, how many steps, which step it is on and which
 * module links its last action used. The graph, the demo backdrop and the branch strip all read the same state,
 * so a result shows up in the card and on the connected branch at once.
 */
export interface BusState {
  module: ModuleId | null;
  total: number;
  step: number;
  lit: LinkId[];
  /** Increases on every new lit link so views can replay a short pulse. */
  flash: number;
  /** The link lit most recently. */
  last: LinkId | null;
}
const EMPTY: BusState = { module: null, total: 0, step: 0, lit: [], flash: 0, last: null };

interface Ctx { state: BusState; set: (fn: (s: BusState) => BusState) => void }
const BusCtx = createContext<Ctx>({ state: EMPTY, set: () => {} });

export function BusProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BusState>(EMPTY);
  const set = useCallback((fn: (s: BusState) => BusState) => setState(fn), []);
  const value = useMemo(() => ({ state, set }), [state, set]);
  return <BusCtx.Provider value={value}>{children}</BusCtx.Provider>;
}

export const useBus = () => useContext(BusCtx).state;

/** Called by a scenario: registers it and returns step/light reporters. */
export function useReport(module: ModuleId, total: number) {
  const { set } = useContext(BusCtx);
  const owner = useRef(module);
  useEffect(() => {
    owner.current = module;
    set(() => ({ ...EMPTY, module, total }));
    return () => set((s) => (s.module === module ? EMPTY : s));
  }, [module, total, set]);
  const step = useCallback((n: number) => set((s) => (s.module === owner.current ? { ...s, step: Math.max(0, Math.min(n, s.total)) } : s)), [set]);
  const light = useCallback((id: LinkId) => set((s) => (s.module === owner.current
    ? { ...s, lit: s.lit.includes(id) ? s.lit : [...s.lit, id], flash: s.flash + 1, last: id } : s)), [set]);
  return useMemo(() => ({ step, light }), [step, light]);
}
