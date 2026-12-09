import { createContext, useContext, useMemo, useReducer, useRef, type ReactNode } from 'react';
import { toSort } from './data';

export type View = 'leitstand' | 'chargen' | 'charge' | 'batterien' | 'anlage';

export interface State {
  view: View;
  drawer: string | null;
  scanner: boolean;
  sortSent: boolean;
  sorted: string[];
  recipeState: 'offen' | 'sende' | 'gesendet';
  phase: 'ausgewertet' | 'verarbeitung' | 'abgeschlossen';
  plan: 'offen' | 'vorschlag' | 'eingeplant';
  toast: string | null;
  toastKey: number;
}

export const initialState: State = {
  view: 'leitstand', drawer: null, scanner: false, sortSent: false, sorted: [],
  recipeState: 'offen', phase: 'ausgewertet', plan: 'offen', toast: null, toastKey: 0,
};

export type Action =
  | { type: 'go'; view: View }
  | { type: 'drawer'; id: string | null }
  | { type: 'scanner'; open: boolean }
  | { type: 'sendSort' }
  | { type: 'sorted'; id: string }
  | { type: 'sortAll' }
  | { type: 'recipe'; state: State['recipeState'] }
  | { type: 'phase'; phase: State['phase'] }
  | { type: 'plan'; plan: State['plan'] }
  | { type: 'toast'; text: string | null }
  | { type: 'reset'; state?: Partial<State> };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'go': return { ...s, view: a.view, drawer: null };
    case 'drawer': return { ...s, drawer: a.id };
    case 'scanner': return { ...s, scanner: a.open, sortSent: s.sortSent || a.open };
    case 'sendSort': return { ...s, sortSent: true };
    case 'sorted': return s.sorted.includes(a.id) ? s : { ...s, sorted: [...s.sorted, a.id] };
    case 'sortAll': return { ...s, sortSent: true, sorted: toSort.map((b) => b.id) };
    case 'recipe': return { ...s, recipeState: a.state };
    case 'phase': return { ...s, phase: a.phase };
    case 'plan': return { ...s, plan: a.plan };
    case 'toast': return { ...s, toast: a.text, toastKey: s.toastKey + 1 };
    case 'reset': return { ...initialState, ...a.state };
  }
}

export type AppEvent =
  | { type: 'view'; view: View }
  | { type: 'battery'; id: string }
  | { type: 'scan'; id: string; hit: boolean }
  | { type: 'sortDone' }
  | { type: 'recipeSent' }
  | { type: 'closed' };

interface Ctx { s: State; d: (a: Action) => void; emit: (e: AppEvent) => void }
const C = createContext<Ctx | null>(null);

export function StoreProvider({ children, init, onEvent }: { children: ReactNode; init?: Partial<State>; onEvent?: (e: AppEvent) => void }) {
  const [s, d] = useReducer(reducer, { ...initialState, ...init });
  const ev = useRef(onEvent);
  ev.current = onEvent;
  const value = useMemo(() => ({ s, d, emit: (e: AppEvent) => ev.current?.(e) }), [s]);
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useStore() {
  const c = useContext(C);
  if (!c) throw new Error('StoreProvider fehlt');
  return c;
}
