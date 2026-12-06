# UX – Kováč Patrik: React prototyp výberu sedadla a asistencie

Odovzdávka 3 z predmetu Používateľské rozhrania a používateľský zážitok (KPI FEI TUKE).
Téma 31: **Výber sedadla a asistencie pri kultúrnom podujatí**.

Prototyp simuluje rezerváciu miesta na predstavenie: výber termínu, prihlásenie / registráciu / pokračovanie ako hosť, plán sály s filtrom (bezbariérové miesta, miesto pre sprievod, štandardné miesta), ponuku sprievodu, údaje diváka s overením preukazu ŤZP, zhrnutie a potvrdenie. Všetky dáta sú simulované lokálne, nič sa neukladá ani neodosiela.

**Video (YouTube, neverejné, do 3 min):** https://youtu.be/DOPLNIŤ

## Spustenie

Potrebné je Node.js 22 (verzia je v `.mise.toml`) a npm.

```bash
npm install
npm run dev
```

Aplikácia sa otvorí na **http://localhost:8443** (port je v `vite.config.ts`; iný port nastavíš premennou `PORT`, napr. `PORT=5173 npm run dev`, vo Windows PowerShell `$env:PORT=5173; npm run dev`).

Produkčný build a jeho ukážka: `npm run build`, potom `npm run preview`.

Projekt vznikol vo Figma Make a používa `pnpm-lock.yaml`; `npm install` ho ignoruje a vytvorí lokálny `package-lock.json` (je v `.gitignore`). Kto používa pnpm, spustí `pnpm install` a `pnpm dev`.

## Čo vyskúšať (scenáre)

| Scenár | Postup |
|---|---|
| **Hlavný scenár** (výber bezbariérového miesta so sprievodom) | Stránka udalosti → Termín **12. 11. 2026, 19:00** → Rezervovať miesta → Pokračovať bez prihlásenia (hosť; prihlásený používateľ preskočí Údaje diváka) → v pláne sály vyber **R1 M2** → Pokračovať → Áno, pridať (susedné R1 M3) → Pokračovať → Údaje diváka (vyplň všetky polia) → Overiť preukaz → Potvrdiť rezerváciu → Potvrdenie |
| **Pravidlo sprievodu: susedné miesto obsadené** | Prihlásenie → Termín **14. 11.** (vypredané) → Vybrať **26. 11. 2026** → vyber **R1 M2** → Pokračovať: susedné miesto pre sprievod R1 M3 je obsadené, preto sa sprievod dá vybrať **na inom voľnom štandardnom mieste** (napr. R2 M2) → Pokračovať so sprievodom → Zhrnutie. Pri voľnom susednom mieste (12. 11.) sa iné miesto vybrať nedá. |
| **Problémový scenár: vypredaný termín** | Termín **14. 11. 2026, 19:00** → Rezervovať miesta → Prihlásenie / hosť → obrazovka Vypredané + iné termíny (Vybrať iný termín, Upozorniť ma) |
| **Problémový scenár: overenie ŤZP zlyhá** | Hosť → ľubovoľné voľné sedadlo → Údaje diváka → vyplň polia → Overiť preukaz → prvýkrát sa zobrazí Overenie ŤZP zlyhalo → **Skúsiť znova** (údaje ostanú, druhý pokus prejde) alebo **Pokračovať bez zľavy** (Zhrnutie bez ŤZP → Potvrdenie bez oznamu o overení) alebo Kontaktovať pokladňu |
| **Bez termínu** | Na stránke udalosti stlač Rezervovať miesta bez výberu termínu → oznam Vyberte termín |

Formuláre nemajú backend: píše sa do nich normálne, používaj vymyslené údaje. Na stránke Údaje diváka sa kontroluje, či sú polia vyplnené a či majú e-mail a platnosť preukazu správny tvar (dátum stačí napísať aj ako `1. 1. 2030`; chyby sa ohlásia čítačke a fokus sa presunie na prvé chybné pole). Overenie preukazu ŤZP **zámerne zlyhá pri prvom pokuse** (simulácia problémového scenára) a pri druhom prejde; stav sa vynuluje obnovením stránky.

Výber termínu ponúka päť termínov (rámy vo Figme majú dva; ďalšie tri som pridal, aby výber nepôsobil prázdno). Obsadenosť sály závisí od termínu (`src/data/reservation.ts`). Bezbariérové sú R1 M1, M2, M4, M5 (širšie tlačidlá), R1 M3 je miesto pre sprievod (susedí s R1 M2 a R1 M4). Voľné bezbariérové miesta: 12. 11. R1 M2; 19. 11. R1 M2, M4; 26. 11. R1 M2 (R1 M3 obsadené); 03. 12. R1 M1, M4, M5 (R1 M3 obsadené); 14. 11. žiadne. Zmena termínu zruší vybrané miesta.

## Dizajnový jazyk

- **Názov:** Simple Design System (SDS)
- **Zdroj:** Figma, https://github.com/figma/sds (MIT licencia)
- Použité: neutrálna šedá škála s tmavým primárnym tlačidlom, svetlé sekundárne tlačidlo, zelený oznam úspechu a oranžový oznam upozornenia, písmo Inter (balík `@fontsource/inter`, lokálne), okrúhlenie 8 px. Tokeny sú v `src/index.css`.

## Štruktúra projektu

```
src/
  app/            App.tsx (providery), routes.tsx (jedna trasa na obrazovku)
  pages/          stránky: EventPage, LoginPage, RegistrationPage, SeatMapPage,
                  CompanionPage, ViewerDetailsPage, VerificationFailedPage,
                  SummaryPage, ConfirmationPage, SoldOutPage, NotFoundPage
  components/     Header, AppLayout, Button, TextField, Dialog, Notice, Card,
                  SeatMap, Seat, FilterPanel, AuthForm, ReservationTimer, PageTitle
  context/        ReservationContext.tsx (spoločný stav rezervácie)
  data/           reservation.ts (sedadlá, termíny)
  index.css       tokeny a štýly
tests/e2e.cjs     automatický test celého prototypu (Playwright)
docs/             figma-make-prompts.md (prompty použité vo Figma Make)
```

Ako to funguje:
- **Stav rezervácie** (termín, hosť / prihlásený, vybrané sedadlo, sprievod, či overenie už raz zlyhalo) je v jednom `ReservationContext`.
- **Tok:** `EventPage` → `/prihlasenie` alebo `/registracia` → po prihlásení či „Pokračovať bez prihlásenia“ sa až potom kontroluje termín (14. 11. → `/vypredane`, inak `/plan-salu`). `SeatMapPage` posiela každé bezbariérové miesto na `/ponuka-sprievodu`, ostatné sedadlá na `/zhrnutie` (prihlásený) alebo `/udaje-divaka` (hosť).
- **Pravidlo sprievodu:** `CompanionPage` najprv ponúkne susedné miesto pre sprievod (R1 M3). Iné voľné štandardné miesto sa dá vybrať len vtedy, keď susedné miesto pre sprievod neexistuje (R1 M1, M5) alebo je obsadené; bezbariérové a obsadené miesta sa ako sprievod vybrať nedajú.
- **Plán sály:** `data/reservation.ts` generuje 24 sedadiel s obsadenosťou podľa termínu; bezbariérové sedadlá sú 1,4× širšie než štandardné.
- **Filter** je skupina radio tlačidiel; sedadlá podľa filtra majú tučné písmo a hrubší okraj, ostatné sú zosvetlené, ale stále vybrateľné.

## Responzivita a prístupnosť

- Rozloženie funguje od 360 px po široký desktop bez vodorovného posunu stránky (flexbox / grid, media queries). Na 360 px majú sedadlá 40 × 48 px (bezbariérové 48 × 48 px); ak by sa rad nezmestil, plán sály sa posúva vodorovne len vo vlastnom rámčeku.
- Sémantické prvky (`header`, `nav`, `main`, nadpisy), `lang="sk"`, odkaz „Preskočiť na obsah“, jedinečný titulok stránky pri každej trase, po zmene stránky sa fokus presunie na hlavný obsah.
- Každé pole má viditeľný `label` a `autocomplete`, povinné polia `aria-required`; chyby polí sú viazané cez `aria-describedby` a `aria-invalid`; oznamy majú `role="status"` / `role="alert"`.
- Sedadlo je `button` s popisom (napr. „Rad 1, miesto 2, bezbariérové, voľné“), vybraté má `aria-pressed`; obsadené sú neaktívne a preškrtnuté (nie len farbou); riadok „Vybrané:“ je `aria-live`.
- Dialógy majú `role="dialog"`, uväznený fokus a návrat fokusu na pôvodné tlačidlo. Zatvárajú sa klávesom Esc, klikom na pozadie alebo vlastným tlačidlom v obsahu, preto nemajú ďalšie tlačidlo ×.
- Celý hlavný aj problémový scenár sa dá prejsť len klávesnicou; fokus má viditeľný obrys.
- Test: `tests/e2e.cjs` prejde všetky scenáre, kontroluje texty, pravidlo sprievodu, klávesnicu, vodorovný posun na 360 / 768 / 1440 px a chyby konzoly (96 kontrol). Playwright nie je závislosť projektu. Spustenie: `npm run build && npm run preview -- --port 4173 --host 127.0.0.1`, v druhom termináli `npm i --no-save playwright && npx playwright install chromium && node tests/e2e.cjs`.

## Reflexia

> Návrh vychádza z výsledkov testovania z odovzdávky 2 a z kontroly exportu. Upravte podľa vlastnej skúsenosti.

**Ktoré pôvodné rozhodnutie bolo chybné.** V prototype som bezbariérové miesta odlišoval hlavne šírkou tlačidla. Dvaja testeri to nepostrehli (TEST 3: „nevie rozpoznať, ktoré miesto je pre bezbariérových ľudí“, TEST 4: „nebolo jasne viditeľné, ktoré miesta sú bezbariérové a ktoré nie“). Rozdiel bol pre nich príliš jemný, preto je v kóde šírka 1,4 : 1 a filter ich navyše zvýrazňuje hrubším okrajom a tučným písmom. Druhé chybné rozhodnutie: pôvodne chýbala cesta späť pri overení preukazu (TEST 3); je tam „Upraviť výber“ aj „Skúsiť znova“. Tretie: sprievod bol vždy voľný hneď vedľa bezbariérového miesta, čo je v reálnej sále nerealistické; nové pravidlo dovolí vybrať sprievod inde len vtedy, keď je susedné miesto obsadené.

**Čo zostáva nevyriešené.** Overenie ŤZP, časovač podržania miest a „Moje rezervácie“ / „Pomoc“ sú len simulácie alebo zástupné odkazy. Dostupnosť bola overená prechodom klávesnicou a automatizovaným testom v prehliadači, nie čítačkou obrazovky (NVDA, VoiceOver) ani so skutočnými používateľmi s postihnutím. Pravidlo sprievodu (iné miesto len pri obsadenom susednom) je môj návrh a v testovaní s používateľmi sa neoverilo; obsadenosť podľa termínu je pevne zadaná v kóde. Odlíšenie bezbariérových miest stále stojí na šírke, okraji a texte; nie je to otestované s ľuďmi, pre ktorých je to dôležité.

**Čo testovať alebo zmeniť ďalej.** (1) Zopakovať úlohu „nájdi bezbariérové miesto“ s TEST 3 a TEST 4 na novom pláne sály a porovnať, či ho nájdu rýchlejšie. (2) Otestovať celý tok čítačkou obrazovky. (3) Skúsiť celý scenár na skutočnom telefóne (hlavne veľkosť sedadiel na 360 px). (4) Nahradiť simulovaný časovač skutočným odpočtom a zistiť, či ľudia po jeho vypršaní vedia, čo sa stalo.

## Použitie AI

**Použitie AI:** áno.

**Nástroje:**
- **Figma Make** – vygeneroval React projekt z rámov testovaného prototypu v1.1 (Figma Design) a z textových promptov.
- **Claude** (Anthropic, Claude Sonnet 5.5, cez Claude Code) – pomoc pri písaní promptov pre Figma Make, kontrola a oprava exportovaného kódu, automatický test v prehliadači, návrh tohto README.

**Účely:**
- Figma Make: štruktúra projektu, komponenty, stránky, smerovanie, základné štýly. Do Figma Make som poslal 6 promptov (celé znenie je v [`docs/figma-make-prompts.md`](docs/figma-make-prompts.md), verzie v histórii Make sú 1 až 6): (1) úvodný prompt s 10 priloženými rámami a textovým popisom 4 oznamov, (2) oprava toku (prihlásenie → až potom kontrola termínu), (3) vylepšenie kódu, prístupnosti a responzivity, (4) odstránenie dopĺňania ukážkového textu po kliku do poľa, (5) zosúladenie s rámami: šírka sedadiel, tlačidlá na prihlásení, hlavička, Údaje diváka, Overenie ŤZP zlyhalo, obsadenosť podľa termínu, pravidlo sprievodu, (6) dialógy bez zbytočného × a viditeľný tvar všetkých tlačidiel.
- Claude: kontrola exportu z Make, opravy uvedené nižšie, spúšťanie scenárov v prehliadači (1440 px, 360 px, klávesnica), `tests/e2e.cjs`, úvodný návrh tohto README.

**Kritické posúdenie (AI výstupy, ktoré som zmenil alebo odmietol):**
1. **Claude + Figma Make: zoznam termínov v prompte 5.** Claude napísal prompt s riadkami začínajúcimi dátumom („12. 11.: obsadené …“). Make ich zobrazil ako číslovaný zoznam a vymyslel si päť termínov (13. 11., 15. 11., 16. 12.) a 14. 11. už nebol vypredaný. Výstup som odmietol a vrátil dva termíny z prototypu vo Figme (14. 11. vypredané) s obsadenosťou podľa návrhu (`src/data/reservation.ts`).
2. **Figma Make: hlavička.** Aktívna sekcia Podujatia vyzerala ako primárne tlačidlo (rovnako ako Registrácia) a Prihlásiť sa / Registrácia zostali po prihlásení aktívne. Aktuálna sekcia je teraz len podčiarknutá s `aria-current="page"`, obe tlačidlá sú po prihlásení `disabled`.
3. **Figma Make: ponuka sprievodu.** Po „Áno, pridať“ export okamžite odišiel na ďalší krok, takže sa sprievod nedal skontrolovať ani zrušiť. Prepísané tak, že sprievod sa potvrdí a zruší na tej istej obrazovke, a pravidlo „iné miesto len pri obsadenom susednom“ som doplnil sám.
4. **Figma Make: dialóg.** Efekt závisel od `onClose`, preto sa pri každom renderi rodiča znova spúšťal a fokus skákal; úvodný fokus bol na ×. Opravené cez `ref` a fokus na prvú akciu; fokus na hlavný obsah po zmene stránky už neruší prvé načítanie.
5. **Figma Make: písmo z externej adresy** `static.figma.com`; nahradené lokálnym balíkom `@fontsource/inter`, aby sa projekt dal spustiť aj bez tejto adresy.
6. **Figma Make: formuláre.** Prísny formát dátumu odmietol bežné `1. 1. 2030`; po neúspešnej validácii nebol fokus na chybnom poli; tlačidlo Potvrdiť rezerváciu bolo neaktívne bez vysvetlenia; polia nemali `autocomplete`. Opravené v `ViewerDetailsPage.tsx`, `AuthForm.tsx`.
7. **Figma Make: plán sály na 360 px.** Sedadlá mali 34 × 54 px s 10 px písmom a názov radu sa prekrýval s prvým sedadlom. Zväčšené na 40 × 48 px s 11 px písmom; Claude pôvodne navrhol 46 px, no rad sa nezmestil a prekrýval označenie radu, preto som zvolil 40 px s 1,2× širšími bezbariérovými sedadlami.
8. **Prevzaté bez zmeny:** štruktúra stránok a komponentov, smerovanie, kontext a väčšina vzhľadu.

Zmeny po exporte sú v Gite po jednej na commit; každý commit spomína, čo a prečo sa menilo.

## Nepovinné podklady

**Zmeny po exporte z Figma Make** (východisková verzia je commit `Figma Make: export projektu (nezmenený, po 6 promptoch)`; každá zmena je samostatný commit):

| Problém alebo zistenie | Vykonaná zmena | Zdroj rozhodnutia | Stav overenia |
|---|---|---|---|
| Make si z promptu 5 vymyslel termíny a 14. 11. nebol vypredané | Dva termíny z návrhu, obsadenosť podľa termínu | Prototyp vo Figme, vlastná kontrola exportu | E2E test scenár C, F; commit `Oprava dát…` |
| Podujatia vyzeralo ako primárne tlačidlo; Prihlásiť sa / Registrácia boli aktívne po prihlásení | Podčiarknutá aktuálna sekcia, `disabled` po prihlásení | Pripomienka pri prehliadke prototypu | E2E test G, audit tvaru ovládacích prvkov |
| Fokus v dialógu skákal; po zmene stránky fokus zostal na zmiznutom prvku | `ref` pre `onClose`, fokus na prvú akciu, fokus na obsah po zmene stránky | Zásady prístupnosti (WCAG 2.2), test klávesnicou | E2E test H |
| Písmo načítané z externej adresy | Lokálny balík `@fontsource/inter` | Spustiteľnosť projektu bez siete | `npm run build` |
| Názov tlačidla termínu nehlásil vybranú hodnotu; polia bez `autocomplete` | `aria-labelledby`, `aria-haspopup`, `autocomplete`, `aria-required` | WCAG 2.2 (4.1.2, 1.3.5) | E2E test, kontrola kódu |
| Sprievod sa nedal po pridaní zrušiť a skontrolovať | Potvrdenie a zrušenie na jednej obrazovke; pravidlo sprievodu | Rám vo Figme, vlastný návrh z testovania (sprievod bol vždy voľný) | E2E test C, D, E; neoverené s používateľmi |
| Po chybe vo formulári fokus nezmenil miesto; potvrdenie neaktívne bez vysvetlenia | Fokus na prvé chybné pole, text pod tlačidlom | WCAG 2.2 (3.3.1) | E2E test A |
| Dátum `1. 1. 2030` bol odmietnutý | Voľnejší formát, kontrola skutočného dňa | Vlastné testovanie | E2E test A, B |
| Dialóg Výber termínu mal tlačidlo ×, hoci sa zatvára aj klikom na pozadie a Esc; v ponuke boli len dva termíny | × odstránené zo všetkých dialógov, päť termínov | Pripomienka pri prehliadke prototypu | E2E test J |
| Tlačidlá v dolnej lište Údajov diváka sa po overení preukazu posunuli, lebo zmizol text vedľa nich | Text je v ľavej časti lišty stále prítomný a mení sa, tlačidlá majú pevné miesto a nelámu sa | Pripomienka pri prehliadke prototypu | E2E test J (poloha tlačidiel pred a po overení) |
| Malé sedadlá a prekryv označenia radu na 360 px | 40 × 48 px, označenie radu v toku, vnútorný posun | Vlastná kontrola screenshotov | E2E test I, screenshoty 360 / 1440 px |
| Chýbal automatický test celého prototypu | `tests/e2e.cjs` (Playwright, 96 kontrol) | Požiadavka na otestovanie všetkých scenárov | Spustený pred odovzdaním |

**Podklady z návrhu:**
- Figma Design (prototyp v1.1): https://www.figma.com/design/vGgZWBmAAWao1cRWxidm4U/UX-Kov%C3%A1%C4%8D-Patrik---Prototyp?node-id=14-2
- FigJam (odovzdávka 2, testovanie a zmeny): https://www.figma.com/board/GHaJOKBQktImD0yDMfQLSz/UX1-Kov%C3%A1%C4%8D-Patrik?node-id=238-741

**Súbory Figma Make:** priečinok `.figma/` a súbory `AGENTS.md`, `CLAUDE.md` pridal Figma Make; sú tu ponechané, lebo `vite.config.ts` číta `.figma/make/site.json` a projekt sa dá znova importovať do Figma Make (ďalšie zmeny cez Make sa potom commitujú samostatne so zmienkou Figma Make).
