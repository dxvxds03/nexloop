# Social Media (Paket 7)

Plan mit Profiltexten, Post-Plan und Regeln: https://claude.ai/artifact/L5cL8sjGL6HMc6dgBy9FoT

- `../utm.csv`: alle Links mit UTM-Parametern, eine Zeile je Post oder Platzierung. Nie von Hand tippen.
- `bilder/`: Profilbilder, Banner, Highlight-Cover und Post-Vorlagen im NEXLOOP-CI.
- `quelle/`: Quellen zum Neubauen.

## Neu bauen

```sh
python3 docs/social/quelle/utm_plan.py     # schreibt docs/utm.csv
python3 docs/social/quelle/build.py        # schreibt social.html
node docs/social/quelle/render.cjs         # schreibt die PNGs nach docs/social/bilder/
```

## UTM-Regeln

- `utm_source`: linkedin, instagram, tiktok, reddit, forum, email, qr
- `utm_medium`: social, paid_social, email, offline
- `utm_campaign`: `<segment>_<thema>_<jjmm>` mit Segment hersteller, recycler, endkunden, alle; jjmm = Startmonat der Kampagne
- `utm_content`: Post-ID (z. B. `li-p03`, `ig-p08`), `profil` für Profil-Links, `motiv-…` für Anzeigen
- Kleinbuchstaben, keine Umlaute, Bindestrich innerhalb eines Teils, Unterstrich zwischen Teilen
- Kein `?v=` in Social-Links, damit die A/B-Zuteilung zufällig bleibt
