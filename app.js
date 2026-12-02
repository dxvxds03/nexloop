(function () {
  "use strict";

  const D = window.NX_DATA;
  const app = document.getElementById("app");
  const modal = document.getElementById("modal");

  document.getElementById("recycler-name").textContent = D.recycler.name;
  document.getElementById("recycler-site").textContent = D.recycler.site;

  /* ---------- Klick-Log (für die Auswertung der Tests) ---------- */
  const LOG_KEY = "nexloop-proto-log";
  let memLog = [];
  function readLog() {
    try { return JSON.parse(localStorage.getItem(LOG_KEY) || "[]"); } catch (e) { return memLog.slice(); }
  }
  function log(event, detail) {
    const entry = { t: new Date().toISOString(), event: event, detail: detail || "" };
    try {
      const l = JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
      l.push(entry);
      localStorage.setItem(LOG_KEY, JSON.stringify(l));
    } catch (e) {
      memLog.push(entry); /* Speicher nicht verfügbar: nur im Arbeitsspeicher */
    }
  }
  function clearLog() {
    memLog = [];
    try { localStorage.removeItem(LOG_KEY); } catch (e) { /* ignorieren */ }
  }

  /* ---------- Hilfsfunktionen ---------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const byId = (id) => D.batteries.find((b) => b.id.toLowerCase() === String(id).toLowerCase());
  const fmtKg = (n) => n.toLocaleString("de-DE") + " kg";
  const tagLabel = { warn: "Achtung", ok: "OK", info: "Hinweis" };

  function sourcePill(b) {
    if (b.source.type === "manufacturer") {
      return `<span class="pill manufacturer">${esc(b.source.label)} · Level ${b.source.level}</span>`;
    }
    return `<span class="pill community">${esc(b.source.label)}</span>`;
  }
  function warnCount(b) {
    return b.actions.filter((a) => a.level === "warn").length;
  }

  /* ---------- Ansicht: Wareneingang ---------- */
  function viewHome() {
    const rows = D.batteries.map((b) => `
      <tr class="click" data-open="${esc(b.id)}">
        <td class="mono">${esc(b.arrival.time)}</td>
        <td><strong>${esc(b.manufacturer)}</strong><br><span class="mono" style="font-size:13px">${esc(b.id)}</span></td>
        <td>${esc(b.model)}<br><small style="color:var(--muted)">${esc(b.arrival.supplier)} · ${b.arrival.units} Stück</small></td>
        <td><span class="pill data">${esc(b.chemistry)}</span></td>
        <td>${sourcePill(b)}</td>
        <td>${warnCount(b) ? `<span class="pill warn">${warnCount(b)} × Achtung</span>` : ""}</td>
      </tr>`).join("");

    app.innerHTML = `
      <h1>Wareneingang</h1>
      <p class="sub">Batterie-ID scannen oder eingeben. Sie sehen sofort, was drinsteckt und wie Sie vorgehen.</p>
      <form class="scan" id="scan-form" autocomplete="off">
        <input id="scan-input" placeholder="z. B. NXL-LFP-2027-04812" aria-label="Batterie-ID">
        <button class="btn" type="submit">Daten abrufen</button>
        <button class="btn secondary" type="button" id="scan-demo" title="Simuliert einen Barcode-Scan">Scan simulieren</button>
      </form>
      <h2>Heutige Anlieferungen</h2>
      <table>
        <thead><tr><th>Zeit</th><th>Hersteller / ID</th><th>Modell / Anlieferer</th><th>Chemie</th><th>Datenquelle</th><th></th></tr></thead>
        <tbody>${rows}</tbody>
      </table>`;

    document.getElementById("scan-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const q = document.getElementById("scan-input").value.trim();
      if (!q) return;
      log("suche", q);
      const hit = byId(q) || D.batteries.find((b) => (b.id + " " + b.manufacturer + " " + b.model).toLowerCase().includes(q.toLowerCase()));
      location.hash = hit ? "#/batterie/" + hit.id : "#/unbekannt/" + encodeURIComponent(q);
    });
    document.getElementById("scan-demo").addEventListener("click", () => {
      const input = document.getElementById("scan-input");
      input.value = D.batteries[0].id;
      log("scan_simuliert", input.value);
      setTimeout(() => (location.hash = "#/batterie/" + D.batteries[0].id), 350);
    });
    app.querySelectorAll("[data-open]").forEach((tr) =>
      tr.addEventListener("click", () => (location.hash = "#/batterie/" + tr.dataset.open)));
  }

  /* ---------- Ansicht: Batterie-Steckbrief ---------- */
  function viewBattery(id, tab) {
    const b = byId(id);
    if (!b) return viewUnknown(id);
    tab = tab || "zusammensetzung";

    const actions = b.actions.map((a) => `
      <div class="action ${a.level}"><span class="tag">${tagLabel[a.level]}</span><span>${esc(a.text)}</span></div>`).join("");

    const kv = (rows) => `<table class="kv"><tbody>${rows.map((r) =>
      `<tr class="${r[2] || ""}"><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join("")}</tbody></table>`;

    let body = "";
    if (tab === "zusammensetzung") {
      body = `<div class="grid2">
        <div><h2>Zusammensetzung</h2>${kv(b.composition)}</div>
        <div><h2>Zustand</h2>${kv(b.state)}
          <h2 style="margin-top:22px">Herkunft</h2>${kv([
            ["Anwendung", b.application],
            ["Produktion", b.producedBatch],
            ["Gewicht je Einheit", fmtKg(b.weightKg)],
          ])}</div>
      </div>`;
    } else if (tab === "demontage") {
      body = `<div class="grid2">
        <div>
          <h2>Demontageschritte</h2>
          <ol class="steps">${b.disassembly.map((s) =>
            `<li><div>${esc(s[0])}<small>${esc(s[1])}</small></div><span class="time">${esc(s[2])}</span></li>`).join("")}</ol>
          <div class="hazards"><h2>Gefahrenhinweise</h2><ul>${b.hazards.map((h) => `<li>${esc(h)}</li>`).join("")}</ul></div>
        </div>
        <figure class="sketch" style="margin:0">${sketch(b)}
          <figcaption>Öffnungsskizze: nummerierte Punkte = Trennstellen, Kreise = Schrauben/Clips.</figcaption>
        </figure>
      </div>`;
    } else if (tab === "quelle") {
      const manu = b.source.type === "manufacturer";
      body = `<div class="grid2">
        <div>
          <h2>Woher kommen die Daten?</h2>
          ${kv([
            ["Quelle", b.source.label],
            ["Siegel", manu ? "Build for Recycling · Level " + b.source.level : "kein Siegel"],
            ["Stand", manu ? "batchgenau, " + b.producedBatch : "Erfahrungswerte, nicht vom Hersteller bestätigt"],
          ])}
        </div>
        <div class="note">
          <strong>Was Sie sehen und was nicht</strong><br>
          Sie sehen Materialklassen und Handlungsanweisungen für die angelieferte Charge.
          Rezepturen und Lieferanten des Herstellers bleiben verschlüsselt.
          ${manu ? "Ihr Abruf wird dem Hersteller im Zugriffsprotokoll angezeigt." : "Ihre Rückmeldungen machen diese Daten für alle Recycler genauer."}
        </div>
      </div>`;
    }

    app.innerHTML = `
      <a href="#/" class="back">← Wareneingang</a>
      <div class="detail-head">
        <div>
          <div class="id">${esc(b.id)}</div>
          <h1>${esc(b.manufacturer)} · ${esc(b.model)}</h1>
          <div class="meta-row">
            <span class="pill data">${esc(b.chemistry)}</span>
            ${sourcePill(b)}
            <span class="pill">${esc(b.arrival.units)} × ${fmtKg(b.weightKg)}</span>
          </div>
        </div>
        <a class="btn secondary" href="#/chargen" style="text-decoration:none">Zur Chargenbildung</a>
      </div>

      <section class="actions">
        <h2>Vorgehen für diese Charge</h2>
        ${actions}
      </section>

      <div class="tabs" role="tablist">
        ${[["zusammensetzung", "Zusammensetzung & Zustand"], ["demontage", "Demontage"], ["quelle", "Datenquelle"]].map(([k, l]) =>
          `<button class="${k === tab ? "active" : ""}" data-tab="${k}">${l}</button>`).join("")}
      </div>
      ${body}

      <div class="feedback-bar">
        <span>Stimmt etwas nicht oder fehlt eine Angabe?</span>
        <button class="btn secondary" id="fb-btn">Fehlende Daten melden</button>
      </div>`;

    app.querySelectorAll("[data-tab]").forEach((btn) =>
      btn.addEventListener("click", () => (location.hash = `#/batterie/${b.id}/${btn.dataset.tab}`)));
    document.getElementById("fb-btn").addEventListener("click", () => openFeedback(b.id));
  }

  /* ---------- Ansicht: keine Daten ---------- */
  function viewUnknown(q) {
    log("keine_daten", q);
    app.innerHTML = `
      <a href="#/" class="back">← Wareneingang</a>
      <div class="empty">
        <h1>Keine Daten zu <span class="mono">${esc(decodeURIComponent(q))}</span></h1>
        <p class="sub">Für diese Batterie liegen weder Herstellerdaten noch Rückmeldungen anderer Recycler vor.</p>
        <div class="note" style="max-width:520px;margin:0 auto 20px;text-align:left">
          <strong>Empfehlung bis zur Klärung</strong><br>
          Wie geladen behandeln und zuerst entladen. Probe ziehen, bevor die Batterie einer Route zugeordnet wird.
        </div>
        <button class="btn" id="contrib">Demontage erfassen &amp; Daten beitragen</button>
      </div>`;
    document.getElementById("contrib").addEventListener("click", () => openFeedback(decodeURIComponent(q)));
  }

  /* ---------- Ansicht: Chargenbildung ---------- */
  function viewChargen() {
    const groups = {};
    D.batteries.forEach((b) => (groups[b.route] = groups[b.route] || []).push(b));
    const order = ["A", "B", "C", "?"];
    const cards = order.filter((r) => groups[r]).map((r) => {
      const list = groups[r];
      const kg = list.reduce((s, b) => s + b.weightKg * b.arrival.units, 0);
      return `<div class="route ${r === "?" ? "unclear" : ""}">
        <h3>${esc(D.routes[r].name)}</h3>
        <p>${esc(D.routes[r].desc)}</p>
        <ul>${list.map((b) => `<li><a href="#/batterie/${esc(b.id)}"><strong>${esc(b.manufacturer)}</strong> · ${esc(b.model)}</a>
          <br><span class="mono" style="font-size:12px">${b.arrival.units} × ${fmtKg(b.weightKg)}</span></li>`).join("")}</ul>
        <div class="sum">Summe: ${fmtKg(kg)}</div>
      </div>`;
    }).join("");

    app.innerHTML = `
      <h1>Chargenbildung</h1>
      <p class="sub">Vorschlag für die heutigen Anlieferungen, sortiert nach Binder und Chemie. Batterien mit unvollständigen Daten stehen unter „Klärung nötig“.</p>
      <div class="routes">${cards}</div>`;
  }

  /* ---------- Ansicht: Testleitfaden ---------- */
  function viewTest() {
    const l = readLog();
    const text = l.map((e) => `${e.t}\t${e.event}\t${e.detail}`).join("\n") || "Noch keine Einträge.";
    app.innerHTML = `
      <h1>Testleitfaden</h1>
      <p class="sub">Nur für das Team. Diese Seite nicht mit der Testperson öffnen.</p>
      <div class="grid2">
        <div>
          <h2>Ablauf (ca. 15 min)</h2>
          <p>Kurz erklären: frühe Version, es geht um ihr Feedback, nicht um einen Test der Person. Laut denken lassen. Eine Person führt, eine protokolliert Zitate und Stellen, an denen die Person zögert.</p>
          <p>Vor jeder Aufgabe „Aufgabe starten“ drücken, danach „Aufgabe beendet“. So steht die Dauer im Log.</p>
          <div class="task"><strong>Aufgabe 1</strong><br>„Es ist gerade ein Modul mit der ID NXL-LFP-2027-04812 angekommen. Muss es vor dem Schreddern entladen werden?“</div>
          <div class="task"><strong>Aufgabe 2</strong><br>„Welche der heutigen Anlieferungen würden Sie zusammen verarbeiten?“</div>
          <div class="task"><strong>Aufgabe 3</strong><br>„Bei der Altbatterie von Nordpack fehlen Angaben. Was würden Sie tun?“</div>
          <h2 style="margin-top:22px">Fragen danach</h2>
          <ul>
            <li>Wie finden Sie das heute heraus, und wie lange dauert das?</li>
            <li>Welche Angabe hat Ihnen am meisten gebracht? Welche fehlt?</li>
            <li>Würden Sie die Daten lieber am Bildschirm sehen oder direkt in der Anlagensteuerung?</li>
            <li>Was wäre Ihnen das pro Jahr oder pro Charge wert?</li>
            <li>Dürfen wir uns für einen Pilot wieder melden?</li>
          </ul>
        </div>
        <div>
          <h2>Klick-Log</h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
            <button class="btn lime" id="t-start">Aufgabe starten</button>
            <button class="btn secondary" id="t-end">Aufgabe beendet</button>
            <button class="btn secondary" id="t-copy">Log kopieren</button>
            <button class="btn secondary" id="t-clear">Log leeren</button>
          </div>
          <div class="log" id="log-box">${esc(text)}</div>
        </div>
      </div>`;

    let n = l.filter((e) => e.event === "aufgabe_start").length;
    document.getElementById("t-start").addEventListener("click", () => { n += 1; log("aufgabe_start", "Aufgabe " + n); route(); });
    document.getElementById("t-end").addEventListener("click", () => { log("aufgabe_ende", "Aufgabe " + n); route(); });
    document.getElementById("t-copy").addEventListener("click", () => {
      try { navigator.clipboard.writeText(text); } catch (e) { /* ignorieren */ }
    });
    document.getElementById("t-clear").addEventListener("click", () => { clearLog(); route(); });
  }

  /* ---------- Feedback-Dialog ---------- */
  function openFeedback(id) {
    log("feedback_geoeffnet", id);
    modal.innerHTML = `<div class="box" role="dialog" aria-modal="true">
      <h2>Daten melden</h2>
      <div class="mono" style="font-size:13px;color:var(--muted)">${esc(id)}</div>
      <label for="fb-field">Was betrifft es?</label>
      <select id="fb-field">
        <option>Binder</option><option>Restladung / Zustand</option><option>Zellaufbau</option>
        <option>Klebstoffe / Verbindungen</option><option>Demontagezeit</option><option>Sonstiges</option>
      </select>
      <label for="fb-text">Ihre Beobachtung</label>
      <textarea id="fb-text" placeholder="z. B. Binder war wasserlöslich, Demontage dauerte 40 min"></textarea>
      <div class="row">
        <button class="btn secondary" id="fb-cancel">Abbrechen</button>
        <button class="btn" id="fb-send">Senden</button>
      </div>
    </div>`;
    modal.hidden = false;
    const close = closeModal;
    document.getElementById("fb-cancel").addEventListener("click", close);
    document.getElementById("fb-send").addEventListener("click", () => {
      log("feedback_gesendet", id + " | " + document.getElementById("fb-field").value + " | " + document.getElementById("fb-text").value);
      modal.querySelector(".box").innerHTML = `<h2>Danke!</h2><p>Ihre Rückmeldung wird geprüft und verbessert die Daten für diese Batterie.</p>
        <div class="row"><button class="btn" id="fb-ok">Schließen</button></div>`;
      document.getElementById("fb-ok").addEventListener("click", close);
    });
  }

  /* ---------- Öffnungsskizze (SVG, schematisch) ---------- */
  function sketch(b) {
    const W = 520, H = 260;
    let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Mono, monospace" font-size="11">`;
    const marker = (x, y, n) =>
      `<circle cx="${x}" cy="${y}" r="9" fill="#B5E34B" stroke="#14261C"/><text x="${x}" y="${y + 4}" text-anchor="middle" fill="#14261C">${n}</text>`;
    const screw = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#14261C" stroke-width="1.5"/>`;

    if (b.format === "pack") {
      s += `<rect x="20" y="30" width="480" height="200" rx="14" fill="#fff" stroke="#14261C" stroke-width="2"/>`;
      s += `<rect x="20" y="30" width="480" height="200" rx="14" fill="none" stroke="#B4540A" stroke-width="3" stroke-dasharray="8 6"/>`;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 22; c++)
        s += `<rect x="${40 + c * 20.5}" y="${55 + r * 42}" width="16" height="34" fill="#EEF3E6" stroke="#14261C" stroke-width="0.8"/>`;
      s += `<text x="260" y="22" text-anchor="middle" fill="#B4540A">umlaufender Dichtkleber: Trennschnitt</text>`;
      s += `<text x="260" y="250" text-anchor="middle" fill="#5B6B60">Zellen strukturell verklebt (Erfahrungswert)</text>`;
      s += marker(500, 130, 1);
    } else {
      const pouch = b.format === "pouch-module";
      const n = pouch ? 12 : (b.model.indexOf("AE-") === 0 ? 12 : 16);
      const x0 = 40, y0 = 60, w = 440, h = 150, gap = 4;
      const cw = (w - gap * (n - 1)) / n;
      s += `<rect x="${x0 - 14}" y="${y0 - 22}" width="${w + 28}" height="${h + 40}" rx="8" fill="#fff" stroke="#14261C" stroke-width="2"/>`;
      if (pouch) {
        [[x0 - 14, y0 + 20], [x0 + w + 14, y0 + 20], [x0 - 14, y0 + h - 20], [x0 + w + 14, y0 + h - 20], [x0 + w / 2, y0 - 22], [x0 + w / 2, y0 + h + 18]]
          .forEach(([x, y]) => (s += `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" fill="#fff" stroke="#14261C" stroke-width="1.5"/>`));
      } else {
        const perSide = (b.model.indexOf("AE-") === 0 ? 10 : 8) / 2;
        for (let i = 0; i < perSide; i++) {
          const x = x0 + (w / (perSide - 1)) * i;
          s += screw(x, y0 - 11) + screw(x, y0 + h + 9);
        }
      }
      for (let i = 0; i < n; i++) {
        const x = x0 + i * (cw + gap);
        s += `<rect x="${x}" y="${y0}" width="${cw}" height="${h}" rx="${pouch ? 1 : 3}" fill="#EEF3E6" stroke="#14261C" stroke-width="1"/>`;
      }
      for (let i = 0; i < n - 1; i++) {
        const x = x0 + (i + 1) * (cw + gap) - gap / 2;
        s += `<line x1="${x - cw / 2}" y1="${y0 + 10}" x2="${x + cw / 2}" y2="${y0 + 10}" stroke="#0303B0" stroke-width="3"/>`;
        s += marker(x, y0 + 10 + (i % 2 ? 22 : 0), i + 1);
      }
      s += `<text x="${W / 2}" y="${H - 4}" text-anchor="middle" fill="#5B6B60">${n} Zellen · blau = Zellverbinder</text>`;
    }
    return s + "</svg>";
  }

  /* ---------- Router ---------- */
  function closeModal() { modal.hidden = true; modal.innerHTML = ""; }
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });

  function route() {
    closeModal();
    const parts = (location.hash || "#/").replace(/^#\/?/, "").split("/");
    const page = parts[0] || "home";
    document.querySelectorAll("[data-nav]").forEach((a) =>
      a.classList.toggle("active", a.dataset.nav === (page === "batterie" || page === "unbekannt" ? "home" : page)));
    if (page !== "test") log("ansicht", (location.hash || "#/"));
    window.scrollTo(0, 0);
    if (page === "batterie") return viewBattery(parts[1], parts[2]);
    if (page === "unbekannt") return viewUnknown(parts[1] || "");
    if (page === "chargen") return viewChargen();
    if (page === "test") return viewTest();
    return viewHome();
  }

  window.addEventListener("hashchange", route);
  route();
})();
