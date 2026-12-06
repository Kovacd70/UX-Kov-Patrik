// E2E test celého prototypu (Playwright). Spustenie: npm run build && npx vite preview --port 4173 --host 127.0.0.1
// potom v druhom termináli: npx playwright install chromium && node tests/e2e.cjs  (Playwright nie je závislosť projektu).
// Iná adresa: BASE_URL=http://127.0.0.1:5000 node tests/e2e.cjs
const { chromium } = require("playwright");
const BASE = process.env.BASE_URL || "http://127.0.0.1:4173";
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("  ✗ FAIL:", m); } };
(async () => {
  const b = await chromium.launch();
  const mk = async (w = 1440, h = 1000) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    page.errs = [];
    page.on("pageerror", (e) => page.errs.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error") page.errs.push(m.text()); });
    return page;
  };
  const at = async (page, path) => {
    await page.waitForURL((u) => new URL(u).pathname === path, { timeout: 4000 });
    await page.waitForFunction(() => document.activeElement && document.activeElement.id === "main-content", null, { timeout: 4000 }).catch(() => {});
  };
  const txt = (page) => page.locator("body").innerText();
  const startReservation = async (page, dateRe) => {
    await page.goto(BASE + "/");
    await page.getByRole("button", { name: /Termín/ }).click();
    await page.getByRole("button", { name: dateRe }).click();
    await page.getByRole("button", { name: "Rezervovať miesta" }).click();
    await at(page, "/prihlasenie");
  };
  const guest = async (page) => { await page.getByRole("button", { name: "Pokračovať bez prihlásenia" }).click(); };
  const login = async (page) => {
    await page.getByLabel("E-mail alebo meno").fill("test@priklad.sk");
    await page.getByLabel("Heslo").fill("heslo123");
    await page.locator("#main-content").getByRole("button", { name: "Prihlásiť sa", exact: true }).click();
  };
  const seat = (page, row, n) => page.getByRole("button", { name: new RegExp(`Rad ${row}, miesto ${n}\\b`) });

  // ---------- A: hlavný scenár hosť 12.11 + sprievod + zlyhanie + opakovanie ----------
  console.log("A) Hosť, 12. 11., sprievod R1 M3, zlyhanie overenia, opakovanie");
  let p = await mk();
  await p.goto(BASE + "/");
  ok((await txt(p)).includes("Názov predstavenia"), "event page title");
  ok(!(await txt(p)).includes("Kultúra"), "bez názvu značky v hlavičke");
  // bez termínu -> oznam
  await p.getByRole("button", { name: "Rezervovať miesta" }).click();
  ok(await p.getByRole("dialog", { name: "Vyberte termín" }).isVisible(), "dialóg Vyberte termín");
  await p.getByRole("button", { name: "Vybrať termín" }).click();
  await p.getByRole("button", { name: /12\. 11\. 2026/ }).click();
  await p.getByRole("button", { name: "Rezervovať miesta" }).click(); await at(p, "/prihlasenie");
  await guest(p); await at(p, "/plan-salu");
  let t = await txt(p);
  ok(true, "");
  ok(t.includes("Vybrané: –"), "Vybrané: – na začiatku");
  ok(t.includes("Širšie tlačidlá sú bezbariérové"), "popis šírky");
  // šírky: bezbariérové sú širšie ako štandardné
  const w = async (r, n) => (await seat(p, r, n).boundingBox()).width;
  const wAcc = await w(1, 2), wStd = await w(2, 1);
  ok(wAcc > wStd * 1.25, `bezbariérové širšie (${wAcc.toFixed(0)} vs ${wStd.toFixed(0)})`);
  ok(await seat(p, 1, 1).isDisabled(), "R1 M1 obsadené (12.11)");
  await seat(p, 1, 2).click();
  ok((await txt(p)).includes("Vybrané: R1 M2 (bezbariérové)"), "Vybrané s popisom");
  await p.getByRole("button", { name: "Pokračovať" }).click(); await at(p, "/ponuka-sprievodu");
  t = await txt(p);
  ok(t.includes("Pridať susedné miesto pre sprievod (R1 M3)?"), "ponuka susedného R1 M3");
  ok(!t.includes("obsadené."), "bez varovania o obsadenom");
  // mapa je len na čítanie, sprievod sa inde vybrať nedá
  await seat(p, 2, 1).click({ force: true });
  ok(!(await txt(p)).includes("Sprievod pridaný") && !(await txt(p)).includes("Sprievod: R2"), "iné miesto sa nevyberie, keď je susedné voľné");
  ok((await seat(p, 2, 1).getAttribute("aria-pressed")) === "false", "R2 M1 nie je vybrané");
  await p.getByRole("button", { name: "Áno, pridať" }).click();
  ok((await txt(p)).includes("Sprievod pridaný: R1 M3"), "sprievod pridaný");
  ok((await seat(p, 1, 3).getAttribute("aria-pressed")) === "true", "R1 M3 vybrané na mape");
  await p.getByRole("button", { name: "Zrušiť sprievod" }).click();
  ok((await seat(p, 1, 3).getAttribute("aria-pressed")) === "false", "zrušenie sprievodu");
  await p.getByRole("button", { name: "Áno, pridať" }).click();
  await p.getByRole("button", { name: "Pokračovať" }).click(); await at(p, "/udaje-divaka");
  t = await txt(p);
  ok(t.includes("Údaje diváka") && t.includes("Zhrnutie") && t.includes("Miesta: R1 M2 (bezbariérové) + R1 M3 (pre sprievod)"), "Údaje diváka: bočné zhrnutie so sprievodom");
  ok(t.includes("Zľava ŤZP: po overení preukazu"), "zľava po overení");
  ok(await p.getByRole("button", { name: "Potvrdiť rezerváciu" }).isDisabled(), "Potvrdiť neaktívne pred overením");
  // validácia
  await p.getByRole("button", { name: "Overiť preukaz" }).click();
  ok((await p.locator(".field-error").count()) === 4, "4 chyby pri prázdnom formulári");
  ok((await p.evaluate(() => document.activeElement.getAttribute("aria-invalid"))) === "true", "fokus na prvé chybné pole");
  await p.getByLabel("Meno a priezvisko").fill("Test Testovac");
  await p.getByLabel("E-mail").fill("zle");
  await p.getByLabel("Preukaz ŤZP – číslo").fill("123456");
  await p.getByLabel("Platnosť preukazu").fill("32");
  await p.getByRole("button", { name: "Overiť preukaz" }).click();
  ok((await p.locator(".field-error").count()) === 2, "2 chyby: e-mail a dátum");
  await p.getByLabel("E-mail").fill("t@priklad.sk");
  await p.getByLabel("Platnosť preukazu").fill("31. 12. 2027");
  await p.getByRole("button", { name: "Overiť preukaz" }).click(); await at(p, "/overenie-zlyhalo");
  t = await txt(p);
  ok(t.includes("Zhrnutie rezervácie") && t.includes("Preukaz ŤZP sa nepodarilo overiť") && t.includes("Platnosť preukazu mohla vypršať. Skúste to znova. Vaše miesta ostávajú podržané."), "obrazovka zlyhania — texty z Figmy");
  ok(await p.getByRole("alert").first().isVisible(), "role alert");
  await p.getByRole("button", { name: "Kontaktovať pokladňu pri komplikáciách" }).click();
  ok(await p.getByRole("dialog", { name: "Kontakt na pokladňu" }).isVisible(), "dialóg kontakt");
  ok((await p.getByRole("dialog").getByRole("button").count()) === 1, "dialóg kontakt: jediné tlačidlo Zavrieť");
  await p.keyboard.press("Escape");
  ok(!(await p.getByRole("dialog").count()), "Esc zatvorí dialóg");
  await p.getByRole("button", { name: "Skúsiť znova" }).click(); await at(p, "/udaje-divaka");
  ok((await p.getByLabel("Meno a priezvisko").inputValue()) === "Test Testovac", "údaje zostali vyplnené po 'Skúsiť znova'");
  await p.getByRole("button", { name: "Overiť preukaz" }).click();
  ok(await p.getByText("Preukaz ŤZP je overený. Zľava bola uplatnená.").isVisible(), "druhé overenie prejde");
  ok((await txt(p)).includes("Zľava ŤZP: uplatnená"), "zľava uplatnená");
  ok(await p.getByRole("button", { name: "Potvrdiť rezerváciu" }).isEnabled(), "Potvrdiť aktívne");
  await p.getByRole("button", { name: "Potvrdiť rezerváciu" }).click(); await at(p, "/potvrdenie");
  t = await txt(p);
  ok(t.includes("Rezervácia je vytvorená") && t.includes("R1 M2 (bezbariérové) + R1 M3 (pre sprievod)") && t.includes("Preukaz ŤZP je overený. Pri vstupe stačí toto potvrdenie."), "potvrdenie so sprievodom a overením");
  await p.getByRole("button", { name: "Stiahnuť potvrdenie" }).click();
  ok(await p.getByRole("dialog", { name: "Potvrdenie stiahnuté" }).isVisible(), "dialóg stiahnuté");
  ok((await p.getByRole("dialog").getByRole("button").count()) === 1, "dialóg stiahnuté má jediné tlačidlo Zavrieť (bez ×)");
  await p.mouse.click(5, 5);
  ok((await p.getByRole("dialog").count()) === 0, "klik na pozadie zatvorí dialóg");
  await p.getByRole("button", { name: "Stiahnuť potvrdenie" }).click();
  await p.keyboard.press("Escape");
  await p.getByRole("button", { name: "Zmeniť rezerváciu" }).click(); await at(p, "/plan-salu");
  ok(p.errs.length === 0, "A: žiadne chyby konzoly: " + p.errs.join("|"));

  // ---------- B: bez zľavy ----------
  console.log("B) Pokračovať bez zľavy");
  p = await mk();
  await startReservation(p, /12\. 11\. 2026/); await guest(p); await at(p, "/plan-salu");
  await seat(p, 2, 2).click();
  ok((await txt(p)).includes("Vybrané: R2 M2 (štandardné)"), "štandardné miesto popis");
  await p.getByRole("button", { name: "Pokračovať" }).click(); await at(p, "/udaje-divaka");
  await p.getByLabel("Meno a priezvisko").fill("A B"); await p.getByLabel("E-mail").fill("a@b.sk");
  await p.getByLabel("Preukaz ŤZP – číslo").fill("1"); await p.getByLabel("Platnosť preukazu").fill("1. 1. 2030");
  await p.getByRole("button", { name: "Overiť preukaz" }).click(); await at(p, "/overenie-zlyhalo");
  await p.getByRole("button", { name: "Pokračovať bez zľavy" }).click(); await at(p, "/zhrnutie");
  t = await txt(p);
  ok(t.includes("Zľava ŤZP: neuplatnená") && t.includes("Miesta: R2 M2 (štandardné)"), "zhrnutie bez ŤZP");
  await p.getByRole("button", { name: "Potvrdiť rezerváciu" }).click(); await at(p, "/potvrdenie");
  ok(!(await txt(p)).includes("Preukaz ŤZP je overený"), "potvrdenie bez ŤZP bez oznamu o overení");
  ok(p.errs.length === 0, "B: žiadne chyby: " + p.errs.join("|"));

  // ---------- C: 14.11 vypredané -> 26.11, sprievod inde ----------
  console.log("C) Prihlásený, 14. 11. vypredané → 26. 11., susedný sprievod obsadený");
  p = await mk();
  await startReservation(p, /14\. 11\. 2026/); await login(p); await at(p, "/vypredane");
  t = await txt(p);
  ok(t.includes("Pre tento termín sú všetky bezbariérové miesta vypredané") && t.includes("19. 11. 2026, 19:00 – voľné: 2") && t.includes("26. 11. 2026, 19:00 – voľné: 1") && t.includes("03. 12. 2026, 17:00 – voľné: 3"), "vypredané + počty voľných z dát");
  await p.getByRole("button", { name: "Upozorniť ma, keď sa miesto uvoľní" }).click();
  ok(await p.getByRole("dialog", { name: "Upozornenie nastavené" }).isVisible(), "dialóg upozornenie");
  await p.keyboard.press("Escape");
  await p.locator(".date-card", { hasText: "26. 11. 2026" }).getByRole("button", { name: "Vybrať" }).click(); await at(p, "/plan-salu");
  ok(await seat(p, 1, 3).isDisabled() && await seat(p, 1, 2).isEnabled(), "26.11: R1 M3 obsadené, R1 M2 voľné");
  ok(await seat(p, 1, 4).isDisabled() && await seat(p, 1, 5).isDisabled() && await seat(p, 1, 1).isDisabled(), "26.11: ostatné bezbariérové obsadené");
  await seat(p, 1, 2).click();
  await p.getByRole("button", { name: "Pokračovať" }).click(); await at(p, "/ponuka-sprievodu");
  t = await txt(p);
  ok(t.includes("Susedné miesto pre sprievod (R1 M3) je obsadené. Sprievod môžete vybrať na inom voľnom mieste v sále."), "oznam: susedné obsadené");
  ok(!t.includes("Áno, pridať"), "nie je ponuka susedného");
  ok(await p.getByRole("button", { name: "Pokračovať so sprievodom" }).getAttribute("disabled") !== null, "Pokračovať so sprievodom neaktívne bez výberu");
  // bezbariérové a obsadené miesta nejdú vybrať ako sprievod
  await seat(p, 1, 2).click({ force: true });
  ok(!(await txt(p)).includes("Sprievod: R1"), "bezbariérové nie je sprievod");
  await seat(p, 2, 3).click({ force: true });
  ok(!(await txt(p)).includes("Sprievod: R2 M3"), "obsadené nie je sprievod");
  await seat(p, 2, 1).click();
  ok((await txt(p)).includes("Sprievod: R2 M1 (štandardné)"), "sprievod R2 M1");
  await seat(p, 2, 1).click();
  ok(!(await txt(p)).includes("Sprievod: R2"), "opätovný klik zruší sprievod");
  await seat(p, 2, 2).click();
  await p.getByRole("button", { name: "Pokračovať so sprievodom" }).click(); await at(p, "/zhrnutie");
  t = await txt(p);
  ok(t.includes("Termín: 26. 11. 2026, 19:00") && t.includes("Miesta: R1 M2 (bezbariérové) + R2 M2 (štandardné)"), "zhrnutie: sprievod inde, termín 26.11");
  await p.getByRole("button", { name: "Upraviť výber" }).click(); await at(p, "/plan-salu");
  ok((await seat(p, 1, 2).getAttribute("aria-pressed")) === "true", "výber R1 M2 ostal po 'Upraviť výber'");
  // zmena termínu zruší výber
  await p.goto(BASE + "/");
  ok(p.url().endsWith("/"), "späť na event");
  ok(p.errs.length === 0, "C: žiadne chyby: " + p.errs.join("|"));

  // ---------- D: Idem sám pri obsadenom susednom ----------
  console.log("D) 26. 11., Idem sám");
  p = await mk();
  await startReservation(p, /14\. 11\. 2026/); await login(p); await at(p, "/vypredane");
  await p.locator(".date-card", { hasText: "26. 11. 2026" }).getByRole("button", { name: "Vybrať" }).click(); await at(p, "/plan-salu");
  await seat(p, 1, 2).click(); await p.getByRole("button", { name: "Pokračovať" }).click(); await at(p, "/ponuka-sprievodu");
  await p.getByRole("button", { name: "Idem sám" }).click(); await at(p, "/zhrnutie");
  ok((await txt(p)).includes("Miesta: R1 M2 (bezbariérové)") && !(await txt(p)).includes("+ R"), "bez sprievodu");

  // ---------- E: 19.11 (M2+M4 voľné) a 03.12 ----------
  console.log("E) 19. 11.: R1 M4 + susedný R1 M3; 03. 12.: R1 M4 bez susedného");
  p = await mk();
  await startReservation(p, /14\. 11\. 2026/); await login(p); await at(p, "/vypredane");
  await p.locator(".date-card", { hasText: "19. 11. 2026" }).getByRole("button", { name: "Vybrať" }).click(); await at(p, "/plan-salu");
  await seat(p, 1, 4).click(); await p.getByRole("button", { name: "Pokračovať" }).click(); await at(p, "/ponuka-sprievodu");
  ok((await txt(p)).includes("Pridať susedné miesto pre sprievod (R1 M3)?"), "19.11: R1 M4 → ponuka R1 M3");
  await p.goto(BASE + "/"); // plná navigácia vymaže stav
  p = await mk();
  await startReservation(p, /14\. 11\. 2026/); await login(p); await at(p, "/vypredane");
  await p.locator(".date-card", { hasText: "03. 12. 2026" }).getByRole("button", { name: "Vybrať" }).click(); await at(p, "/plan-salu");
  const freeAcc = await p.locator(".seat--accessible:not(:disabled)").count();
  ok(freeAcc === 3, "03.12: 3 voľné bezbariérové (" + freeAcc + ")");
  await seat(p, 1, 4).click(); await p.getByRole("button", { name: "Pokračovať" }).click(); await at(p, "/ponuka-sprievodu");
  ok((await txt(p)).includes("Susedné miesto pre sprievod (R1 M3) je obsadené"), "03.12: R1 M4 → susedné obsadené");

  // ---------- F: zmena termínu maže výber ----------
  console.log("F) Zmena termínu zruší výber; priame URL");
  p = await mk();
  await startReservation(p, /12\. 11\. 2026/); await guest(p); await at(p, "/plan-salu");
  await seat(p, 1, 2).click();
  await p.getByRole("link", { name: "Podujatia" }).click();
  await p.getByRole("button", { name: /Termín/ }).click();
  await p.getByRole("dialog").getByRole("button", { name: /12\. 11\. 2026/ }).click(); // rovnaký termín: výber ostáva
  await p.getByRole("button", { name: "Rezervovať miesta" }).click(); await at(p, "/prihlasenie"); await guest(p); await at(p, "/plan-salu");
  ok((await txt(p)).includes("Vybrané: R1 M2 (bezbariérové)"), "rovnaký termín: výber ostáva");
  await p.getByRole("link", { name: "Podujatia" }).click();
  await p.getByRole("button", { name: /Termín/ }).click();
  await p.getByRole("dialog").getByRole("button", { name: /14\. 11\. 2026/ }).click();
  await p.getByRole("button", { name: /Termín/ }).click();
  await p.getByRole("dialog").getByRole("button", { name: /12\. 11\. 2026/ }).click();
  await p.getByRole("button", { name: "Rezervovať miesta" }).click(); await at(p, "/prihlasenie"); await guest(p); await at(p, "/plan-salu");
  ok((await txt(p)).includes("Vybrané: –"), "zmena termínu zruší výber");
  await p.goto(BASE + "/ponuka-sprievodu"); await p.waitForURL((u) => new URL(u).pathname === "/plan-salu");
  ok(true, "/ponuka-sprievodu bez výberu → /plan-salu");

  // ---------- G: login/registrácia vzhľad ----------
  console.log("G) Prihlásenie a registrácia");
  p = await mk();
  await p.goto(BASE + "/prihlasenie");
  ok(await p.getByRole("link", { name: "Nemáte konto? Vytvoriť konto" }).isVisible(), "prepínač na registráciu");
  await p.getByRole("link", { name: "Nemáte konto? Vytvoriť konto" }).click(); await at(p, "/registracia");
  ok((await p.getByPlaceholder("Jozo priklad").count()) === 1 && (await p.getByPlaceholder("JozoMrkvicka@priklad.sk").count()) === 1 && (await p.getByPlaceholder("Informácie o svojom ŤZP preukaze").count()) === 1, "placeholdery registrácie");
  ok(await p.getByRole("button", { name: "Pokračovať bez prihlásenia" }).isVisible(), "hosť na registrácii");
  ok((await p.getByLabel("Heslo", { exact: true }).getAttribute("type")) === "password", "heslo skryté");
  ok(p.errs.length === 0, "G: žiadne chyby");

  // ---------- H: klávesnica ----------
  console.log("H) Klávesnica na pláne sály");
  p = await mk();
  await startReservation(p, /12\. 11\. 2026/); await guest(p); await at(p, "/plan-salu");
  for (let i = 0; i < 40; i++) {
    await p.keyboard.press("Tab");
    const lab = await p.evaluate(() => document.activeElement.getAttribute("aria-label") || "");
    if (lab.startsWith("Rad 1, miesto 2")) break;
  }
  ok((await p.evaluate(() => document.activeElement.getAttribute("aria-label") || "")).startsWith("Rad 1, miesto 2"), "Tab dôjde na R1 M2");
  await p.keyboard.press("Enter");
  ok((await txt(p)).includes("Vybrané: R1 M2 (bezbariérové)"), "Enter vyberie miesto");

  // ---------- I: responzivita a prelievanie ----------
  console.log("I) Responzivita: 360, 768, 1440 – bez vodorovného posunu");
  for (const width of [360, 768, 1440]) {
    p = await mk(width, 900);
    const routes = [];
    await startReservation(p, /12\. 11\. 2026/);
    const chk = async (name) => {
      const o = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      ok(o <= 0, `${width}px ${name}: vodorovný posun ${o}`);
    };
    await chk("prihlásenie");
    await guest(p); await at(p, "/plan-salu"); await chk("plán sály");
    await seat(p, 1, 2).click(); await p.getByRole("button", { name: "Pokračovať" }).click(); await at(p, "/ponuka-sprievodu"); await chk("ponuka sprievodu");
    await p.getByRole("button", { name: "Áno, pridať" }).click();
    await p.getByRole("button", { name: "Pokračovať" }).click(); await at(p, "/udaje-divaka"); await chk("údaje diváka");
    await p.getByRole("button", { name: "Overiť preukaz" }).click(); await chk("údaje s chybami");
    await p.getByLabel("Meno a priezvisko").fill("A B"); await p.getByLabel("E-mail").fill("a@b.sk");
    await p.getByLabel("Preukaz ŤZP – číslo").fill("1"); await p.getByLabel("Platnosť preukazu").fill("1. 1. 2030");
    await p.getByRole("button", { name: "Overiť preukaz" }).click(); await at(p, "/overenie-zlyhalo"); await chk("zlyhanie");
    await p.getByRole("button", { name: "Pokračovať bez zľavy" }).click(); await at(p, "/zhrnutie"); await chk("zhrnutie");
    await p.getByRole("button", { name: "Potvrdiť rezerváciu" }).click(); await at(p, "/potvrdenie"); await chk("potvrdenie");
    ok(p.errs.length === 0, `I ${width}: žiadne chyby: ` + p.errs.join("|"));
  }

  console.log("J) Dialóg termínu bez ×, viac termínov, stabilná dolná lišta");
  p = await mk(1280, 900);
  await p.goto(BASE + "/");
  await p.getByRole("button", { name: /Termín/ }).click();
  const dlg = p.getByRole("dialog");
  ok((await dlg.getByRole("button").count()) === 5, "výber termínu ponúka 5 termínov a žiadne tlačidlo ×");
  ok((await dlg.getByRole("button", { name: "Zavrieť" }).count()) === 0, "dialóg nemá tlačidlo Zavrieť/×");
  await p.mouse.click(5, 5);
  ok((await p.getByRole("dialog").count()) === 0, "klik na pozadie zatvorí dialóg");
  await p.getByRole("button", { name: /Termín/ }).click();
  await p.keyboard.press("Escape");
  ok((await p.getByRole("dialog").count()) === 0, "Esc zatvorí dialóg");
  await startReservation(p, /19\. 11\. 2026/);
  await guest(p); await at(p, "/plan-salu");
  await seat(p, 2, 2).click(); await p.getByRole("button", { name: "Pokračovať" }).click(); await at(p, "/udaje-divaka");
  const pos = async () => p.evaluate(() => [...document.querySelectorAll(".reservation-panel .button")].map((el) => Math.round(el.getBoundingClientRect().left) + "," + Math.round(el.getBoundingClientRect().top)).join(" "));
  const before = await pos();
  await p.getByLabel("Meno a priezvisko").fill("A B"); await p.getByLabel("E-mail").fill("a@b.sk");
  await p.getByLabel("Preukaz ŤZP – číslo").fill("1"); await p.getByLabel("Platnosť preukazu").fill("1. 1. 2030");
  await p.getByRole("button", { name: "Overiť preukaz" }).click(); await at(p, "/overenie-zlyhalo");
  await p.getByRole("button", { name: "Skúsiť znova" }).click(); await at(p, "/udaje-divaka");
  await p.getByRole("button", { name: "Overiť preukaz" }).click();
  await p.getByRole("button", { name: "Potvrdiť rezerváciu" }).waitFor();
  await p.waitForFunction(() => !document.querySelector(".reservation-panel .button:disabled"));
  const after = await pos();
  const x = (v) => v.split(" ").map((t) => t.split(",")[0]).join(" ");
  ok(x(before) === x(after), `tlačidlá v dolnej lište sa po overení nepohnú vodorovne (${before} → ${after})`);

  console.log(`\nVýsledok: ${pass} OK, ${fail} FAIL`);
  await b.close();
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error("TEST CRASH:", e); process.exit(2); });
