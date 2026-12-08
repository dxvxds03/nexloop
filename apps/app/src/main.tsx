import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { StoreProvider, useStore, type View } from './store';
import { AppShell } from './app/App';
import { Handgeraet } from './app/Handgeraet';
import { Tour } from './tour/Tour';
import { CHARGE } from './data';
import './styles.css';

const VIEW_PATH: Record<View, string> = {
  leitstand: '/app', chargen: '/app/chargen', charge: `/app/chargen/${CHARGE.id}`, batterien: '/app/batterien', anlage: '/app/anlage',
};
const viewFromPath = (p: string): View =>
  (Object.entries(VIEW_PATH).sort((a, b) => b[1].length - a[1].length).find(([, path]) => p.startsWith(path))?.[0] as View) ?? 'leitstand';

/** Safari verliert das Favicon nach pushState/popstate; Icon-Links neu einhängen holt es zurück. */
const refreshIcons = () =>
  document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]').forEach((l) => {
    const c = l.cloneNode() as HTMLLinkElement;
    l.remove();
    document.head.appendChild(c);
  });

/** App direkt (ohne Präsentation): Ansicht wird in der Adresse gespiegelt. */
function UrlSync() {
  const { s, d } = useStore();
  useEffect(() => {
    const want = VIEW_PATH[s.view];
    if (location.pathname !== want) { history.pushState(null, '', want); refreshIcons(); }
  }, [s.view]);
  useEffect(() => {
    const on = () => { d({ type: 'go', view: viewFromPath(location.pathname) }); refreshIcons(); };
    addEventListener('popstate', on);
    return () => removeEventListener('popstate', on);
  }, []);
  return null;
}

function Root() {
  const p = location.pathname.replace(/\/+$/, '') || '/';
  if (p.startsWith('/app')) {
    return (
      <StoreProvider init={{ view: viewFromPath(p) }}>
        <UrlSync />
        <AppShell />
      </StoreProvider>
    );
  }
  if (p.startsWith('/scanner')) {
    return (
      <StoreProvider init={{ sortSent: true }}>
        <div className="hg-page"><Handgeraet camera /></div>
      </StoreProvider>
    );
  }
  return <Tour />;
}

createRoot(document.getElementById('root')!).render(<StrictMode><Root /></StrictMode>);
