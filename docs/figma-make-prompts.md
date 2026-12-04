# Prompty pre Figma Make

Tu je úplné znenie všetkých šiestich promptov, ktoré som poslal do Figma Make (projekt Seat Reservation Website). Prompty 1 až 4 sú skopírované z histórie chatu v Make (číslovanie zoznamov sa pri kopírovaní z chatu stráca). Prompty 5 a 6 som vkladal zo súboru, preto je tu ich pôvodné znenie. Prvý prompt mal pripojených 10 rámov z prototypu vo Figme (Figma Design, strana „Prototyp v1“).

Po každom prompte Make vytvoril verziu projektu (Make version 1 až 6). Zdrojový kód z poslednej verzie je v repozitári ako prvý commit po „Initial commit“ (`Figma Make: export projektu (nezmenený, po 6 promptoch)`); všetky zmeny, ktoré som urobil až po exporte priamo v kóde, sú v histórii Gitu po jednej na commit (prehľad v tabuľke v README, sekcia Nepovinné podklady).

**Známy problém promptu 5 (chyba v AI výstupe):** riadky o obsadenosti podľa termínu začínali dátumom (napr. „12. 11.: obsadené …“). Chat v Make ich zobrazil ako číslovaný zoznam a Make ich pochopil ako zoznam piatich nových termínov (vymyslel si 13. 11., 15. 11., 16. 12.). Dátumy a obsadenosť som preto opravil ručne v `src/data/reservation.ts` (commit `Oprava dát: termíny 12. 11. a 14. 11. (vypredané) a obsadenosť podľa návrhu`). Text promptu 5 nižšie je znenie, ktoré som poslal; do budúcna by som riadky nezačínal dátumom.

## Prompt 1: Úvodný prompt (verzia 1)

```text
The attached frames are the exact visual reference for the main screens. The 4 small popups/notices are NOT attached; build them yourself from the text description below, reusing the same components, colors, typography and spacing as the attached frames (same modal/notice style, same buttons). Do not introduce any new visual style.

Build a responsive React prototype of a cultural-event seat reservation website. Use the attached Figma frames as the exact source for layout, texts (Slovak), colors, typography and components.
Do not invent new screens or features beyond those described; keep the visual language of the frames (Simple Design System look, Inter font, dark primary buttons, light-gray neutral buttons, green success notice).

Screens: Stránka udalosti, Prihlásenie (+ states with name / name+password typed), Registrácia, Plán sály s filtrom, Ponuka sprievodu, Zhrnutie rezervácie, Potvrdenie rezervácie, Vypredané + iné termíny, Údaje diváka a overenie preukazu, Overenie ŤZP zlyhalo, plus the popups (Výber termínu, upozornenie nastavené, potvrdenie stiahnuté, vyberte termín).
Popups (not attached, build from this description):

"Výber termínu": modal with the two event dates as selectable options (12. 11. 2026, 19:00 and 14. 11. 2026, 19:00), closes after choosing and fills the date field; the 14. 11. date is sold out and leads to the "Vypredané" screen.
"Vyberte termín": small notice shown when "Rezervovať miesta" is pressed with no date chosen; has a button that opens the date popup.
"Upozornenie nastavené": confirmation notice after "Upozorniť ma" on the sold-out screen.
"Potvrdenie stiahnuté": confirmation notice after "Stiahnuť potvrdenie" on the confirmation screen.

Behaviour:

Event page starts with no date selected. Date dropdown opens a popup with the two dates. "Rezervovať miesta" without a date shows the popup "Vyberte termín". One of the dates is sold out and leads to the sold-out screen with other dates, "Upozorniť ma" and "Stiahnuť potvrdenie" notices (as in frames).
Header: Podujatia, Moje rezervácie, Pomoc, Prihlásiť sa, Registrácia. After login the Prihlásiť sa / Registrácia buttons are disabled. Login and registration forms are simulated (no backend); in the prototype clicking a field fills in sample text as in the frames.
Seat map (rows R1-R5): R1 M1, M2, M4, M5 are wide accessible seats, all others are narrow standard seats, R1 M3 is the companion seat. R1 M1, R1 M4, R1 M5, R2 M3 and R4 M4 are occupied, all other 19 seats are free and selectable (click again to deselect). The filter is radio-like (accessible / companion / standard / all); seats matching the filter get bold text and a thicker border, the others are dimmed but still selectable.
Under the map: "Vybrané: <seat>" and a "Pokračovať" button, disabled until a seat is selected.
Choosing accessible seat R1 M2 leads to "Ponuka sprievodu": "Áno, pridať" adds companion seat R1 M3 on the same screen (green notice "Sprievod pridaný..." and button "Zrušiť sprievod"); "Idem sám" continues without companion. Summary must show the companion only if it was added.
Any other seat: logged-in user goes to Zhrnutie, guest goes to Údaje diváka (4 fields + "Overiť preukaz"); verification may fail -> screen "Overenie ŤZP zlyhalo". "Upraviť výber" returns to the seat map. A hold timer text "Miesto je pre vás podržané 10:00 min" is shown.
Zhrnutie -> Potvrdiť rezerváciu -> Potvrdenie rezervácie.

Quality: responsive (360 px up to desktop, seat map must scale and not overflow), semantic HTML, keyboard operable with visible focus, text labels on all fields and controls, sufficient contrast, clear feedback messages. Use simulated local data only, split the code into components and pages.
```

## Prompt 2: Oprava toku a prihlásenia/registrácie (verzia 2)

```text
Fix the flow and the login/registration screens to match the attached frames exactly.

Selecting a date in the date popup must only fill in the date field on the event page. It must NOT navigate anywhere.
"Rezervovať miesta" (with a date selected) always goes to the Prihlásenie screen first. The sold-out check happens only after that step.
Prihlásenie screen contents (exactly as in the frame): title "Prihlásenie"; field "E-mail alebo meno" (placeholder "meno@priklad.sk"); field "Heslo" (placeholder "Zadajte heslo"); primary button "Prihlásiť sa"; text link "Nemáte konto? Vytvoriť konto" (goes to Registrácia); button/link "Pokračovať bez prihlásenia" (guest); note "Preukaz ŤZP sa overí raz pri registrácii a ostane uložený vo vašom profile." Remove "Zabudol som heslo" – it is not in the design.
Registrácia screen as in the frame: fields Meno, Priezvisko, E-mail, Preukaz ŤZP, Heslo, Potvrdenie hesla; button "Vytvoriť konto"; link "Máte konto? Prihlásiť sa"; button "Pokračovať bez prihlásenia".
After "Prihlásiť sa" or "Vytvoriť konto" the user is logged in (header buttons Prihlásiť sa / Registrácia become disabled). After "Pokračovať bez prihlásenia" the user is a guest (not logged in). The simulated forms accept any input.
After step 5, for both logged-in users and guests: if the selected date is 14. 11. 2026, 19:00, go to the "Vypredané + iné termíny" screen; otherwise go to the seat map ("Plán sály s filtrom"). The date 12. 11. 2026, 19:00 is available.
Guests later reach "Údaje diváka a overenie preukazu" after choosing a seat; logged-in users go straight to "Zhrnutie rezervácie".

Keep everything else unchanged.
```

## Prompt 3: Záverečné vylepšenie kódu, prístupnosti a responzivity (verzia 3)

```text
Final polish pass. Do NOT change the visual design, texts or behaviour that already match the frames. Only improve code quality, accessibility and responsiveness as described below.

Code structure

Use React Router with one route per page (e.g. /, /prihlasenie, /registracia, /plan-salu, /ponuka-sprievodu, /udaje-divaka, /overenie-zlyhalo, /zhrnutie, /potvrdenie, /vypredane) so the browser Back button and direct URLs work.
Put pages in src/pages and reusable parts in src/components (Header, Button, TextField, Modal/Dialog, Notice, SeatMap, Seat, FilterPanel, ReservationTimer, etc.). Keep seats, dates and sample texts in src/data. Keep the shared reservation state (selected date, logged in / guest, selected seat, companion) in one React context.
Remove all unused components, imports, assets and dependencies (including unused UI-kit components). No dead code.

Accessibility

Semantic HTML (header, nav, main, headings in order, buttons are <button>, links are <a>); <html lang="sk">; a "Preskočiť na obsah" skip link; unique page title per route.
Every input has a visible <label> linked to it; errors and notices use role="alert" or role="status" (aria-live), not colour only.
Seat map: each seat is a <button> with an aria-label such as "Rad 2, miesto 3, voľné" / "obsadené" / "bezbariérové, voľné" / "miesto pre sprievod"; selected seat uses aria-pressed; occupied seats are disabled and also marked by strike-through text (not only by colour). The filter is a <fieldset> with <legend>"Filter" and radio inputs. The "Vybrané:" row is an aria-live="polite" region.
Popups (date picker, notices) are real dialogs: role="dialog", aria-modal, labelled by their title, focus moves into the dialog on open, is trapped inside, Esc closes it, and focus returns to the opener.
The whole scenario (main + sold-out + guest + failed verification) must be usable with the keyboard only; every interactive element has a clearly visible focus outline (at least 2 px, good contrast). Do not announce every second of the hold timer to screen readers.
Text contrast at least 4.5:1, including disabled-looking and secondary text.

Responsiveness

Layout works from 360 px width up to wide desktop with no horizontal page scroll: header nav wraps or collapses, filter panel stacks above the seat map on narrow screens, the seat map scales down (or scrolls only inside its own container), forms and buttons become full width on mobile. Touch targets at least 44 px.
Use flexbox/grid and CSS media queries (or Tailwind breakpoints), not fixed pixel widths.
```

## Prompt 4: Odstránenie dopĺňania ukážkového textu (verzia 4)

```text
Remove the sample-text autofill from all form fields (Prihlásenie, Registrácia, Údaje diváka). Clicking into a field must not insert any text. These fields should be ordinary editable inputs that show only their placeholder until the user types. Keep the labels, placeholders, autocomplete attributes, validation behaviour and all other behaviour and styling unchanged. Remove the now unused sample-value data and code as well.
```

## Prompt 5: Zosúladenie s rámami a nové správanie (verzia 5)

```text
Uprav prototyp podľa týchto zmien, zvyšok nemeň.

1) Plán sály: bezbariérové sedadlá (R1 M1, M2, M4, M5) musia byť výrazne širšie ako štandardné, približne 1,4-násobok šírky štandardného sedadla. Štandardné sedadlá a miesto pre sprievod R1 M3 majú rovnakú šírku vo všetkých riadkoch, kratšie riadky sú vycentrované, mapa sa zmenšuje bez vodorovného posunu aj na šírke 360 px. Text pod mapou ostáva. Riadok pod mapou ukazuje popis miesta: Vybrané: R1 M2 (bezbariérové), R1 M3 (pre sprievod), R2 M1 (štandardné).

2) Prihlásenie a Registrácia: "Nemáte konto? Vytvoriť konto" a "Máte konto? Prihlásiť sa" sú sekundárne tlačidlá na celú šírku (sivé pozadie, okraj, rovnaký tvar ako ostatné tlačidlá), nie podčiarknutý odkaz. "Pokračovať bez prihlásenia" je ghost tlačidlo na celú šírku (bez pozadia a okraja). Placeholdery v Registrácii: Meno "Jozo priklad", Priezvisko "Mrkvicka priklad", E-mail "JozoMrkvicka@priklad.sk", Preukaz ŤZP "Informácie o svojom ŤZP preukaze", Heslo a Potvrdenie hesla "Zadajte heslo".

3) Hlavička: bez názvu "Kultúra". Vľavo navigácia Podujatia (zvýraznená tmavým pozadím a bielym textom), Moje rezervácie, Pomoc. Vpravo tlačidlá Prihlásiť sa (sekundárne) a Registrácia (primárne), obe skutočné tlačidlá.

4) Údaje diváka: nadpis "Údaje diváka", polia Meno a priezvisko, E-mail, Preukaz ŤZP – číslo, Platnosť preukazu (placeholder DD. MM. RRRR), pod nimi tlačidlo Overiť preukaz. Vpravo karta Zhrnutie s riadkami Termín, Miesta (napr. R1 M2 (bezbariérové) + R1 M3 (pre sprievod)), "Zľava ŤZP: po overení preukazu", "Cena spolu: 00,00 €". Dole panel s textom "Podržanie vybraných miest vyprší o 08:30" a tlačidlami Upraviť výber a Potvrdiť rezerváciu (neaktívne, kým preukaz nie je overený). Prázdne polia pri Overiť preukaz zobrazia chybu pod poľom ("Vyplňte pole ..."), nesprávny e-mail alebo dátum tiež. Prvé overenie vždy zlyhá a vedie na obrazovku Overenie ŤZP zlyhalo, druhé prejde a zobrazí oznam "Preukaz ŤZP je overený. Zľava bola uplatnená."

5) Overenie ŤZP zlyhalo: nadpis "Zhrnutie rezervácie", červený oznam s tučným nadpisom "Preukaz ŤZP sa nepodarilo overiť", textom "Platnosť preukazu mohla vypršať. Skúste to znova. Vaše miesta ostávajú podržané." a tlačidlami na celú šírku: Skúsiť znova (späť na Údaje diváka, údaje ostanú vyplnené), Pokračovať bez zľavy (na Zhrnutie so "Zľava ŤZP: neuplatnená" a potom Potvrdenie bez oznamu o overení preukazu), Kontaktovať pokladňu pri komplikáciách (ghost, otvorí dialóg so zástupným textom).

6) Obsadenosť sály závisí od termínu.
12. 11.: obsadené R1 M1, R1 M4, R1 M5, R2 M3, R4 M4.
14. 11.: všetky bezbariérové a R1 M3 obsadené (vypredané).
19. 11.: obsadené R1 M1, R1 M5, R2 M3, R3 M2.
26. 11.: obsadené R1 M1, R1 M3, R1 M4, R1 M5, R2 M3, R2 M4, R4 M4 (voľné bezbariérové je len R1 M2).
03. 12.: obsadené R1 M2, R1 M3, R2 M1, R4 M4.
Počet voľných bezbariérových miest pri Iných termínoch sa počíta z týchto dát (19. 11. voľné: 2, 26. 11. voľné: 1, 03. 12. voľné: 3). Zmena termínu zruší vybrané miesta.

7) Pravidlo sprievodu na obrazovke Ponuka sprievodu: po výbere bezbariérového miesta sa najprv ponúka susedné miesto pre sprievod R1 M3 ("Pridať susedné miesto pre sprievod (R1 M3)?", Áno, pridať / Idem sám). Mapa je vtedy len na čítanie a iné miesto sa ako sprievod vybrať nedá. LEN AK je R1 M3 obsadené (alebo vedľa vybraného miesta nie je, napr. R1 M1 a R1 M5), zobraz žltý oznam "Susedné miesto pre sprievod (R1 M3) je obsadené. Sprievod môžete vybrať na inom voľnom mieste v sále." a dovoľ vybrať ako sprievod ľubovoľné voľné štandardné miesto (bezbariérové a obsadené miesta nejdú vybrať, opätovný klik výber zruší). Tlačidlá: Pokračovať so sprievodom (aktívne až po výbere), Zrušiť sprievod, Idem sám. Zhrnutie a Potvrdenie ukazujú vybrané miesta s popisom, napr. R1 M2 (bezbariérové) + R2 M2 (štandardné).

Ponechaj prístupnosť: viditeľné labely, aria-label sedadiel, dialógy s Esc a návratom fokusu, fokus na hlavný obsah po zmene stránky.
```

## Prompt 6: Dialógy a tlačidlá (verzia 6)

```text
Dve úpravy, zvyšok nemeň.

(1) Dialógy, ktoré majú vlastné tlačidlo Zavrieť (Potvrdenie stiahnuté, Upozornenie nastavené, Kontakt na pokladňu), nemajú mať v hlavičke tlačidlo ×; zatvárajú sa tlačidlom Zavrieť, klávesom Esc aj klikom na pozadie. Dialógy bez tlačidla Zavrieť (Výber termínu, Vyberte termín) si × ponechajú.

(2) Ghost tlačidlá (Pokračovať bez prihlásenia, Kontaktovať pokladňu pri komplikáciách) musia mať viditeľný okraj 1 px (#767676) a priehľadné pozadie, aby vyzerali ako tlačidlá. Tlačidlo Idem sám na obrazovke Ponuka sprievodu musí byť sekundárne tlačidlo (sivé pozadie a okraj), nie holý text. Každý ovládací prvok na všetkých obrazovkách musí mať viditeľný tvar tlačidla, okrem odkazov v hlavnej navigácii.
```
