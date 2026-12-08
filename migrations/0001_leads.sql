-- Formular-Eingänge der Smoke-Test-Website (Pilotanfragen, Akku-Check usw.).
-- Newsletter-Adressen werden NICHT gespeichert (fiktives Projekt, kein Versand).
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  form TEXT NOT NULL,          -- z. B. pilot-hersteller, pilot-recycler, akku-check
  segment TEXT,                -- hersteller | recycler | endkunde
  variant TEXT,                -- A/B-Variante, z. B. t1-a
  page TEXT,
  utm_source TEXT, utm_medium TEXT, utm_campaign TEXT, utm_content TEXT,
  data TEXT NOT NULL,          -- Formularfelder als JSON
  host TEXT                    -- nexloop.eu oder <branch>.nexloop.eu (Vorschau-Daten ausfiltern)
);
CREATE INDEX IF NOT EXISTS leads_form ON leads(form, created_at);
