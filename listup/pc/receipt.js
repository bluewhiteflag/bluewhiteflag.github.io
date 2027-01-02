// ListUp sur PC — lecture d'un ticket de caisse (2.7.4), même logique que l'appli (shared/.../data/Receipt.kt) :
// lignes remises en ordre, articles et prix, rapprochement avec les produits pris. Le texte est lu dans le navigateur
// (Tesseract, fichiers dans ocr/, rien envoyé en ligne).
(function (G) {
  "use strict";
  const normalize = s => String(s).toLowerCase().trim().replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFD").replace(/[̀-ͯ]/g, "");
  const words = s => normalize(s).split(/[^a-z0-9]+/).filter(Boolean);
  const letters = s => (String(s).match(/\p{L}/gu) || []).length;

  /** Morceaux { text, left, top, right, bottom } → lignes du ticket (même hauteur = même ligne, de gauche à droite). */
  function rows(boxes) {
    const rs = [];
    for (const b of boxes.filter(b => String(b.text).trim()).sort((a, b) => Math.floor((a.top + a.bottom) / 2) - Math.floor((b.top + b.bottom) / 2))) {
      const c = (b.top + b.bottom) / 2, h = Math.max(1, b.bottom - b.top);
      let r = null;
      for (let i = rs.length - 1; i >= 0; i--) if (Math.abs(rs[i].center - c) < Math.min(rs[i].h, h) * 0.55) { r = rs[i]; break; }
      if (!r) rs.push({ center: c, h, parts: [b] });
      else { r.parts.push(b); r.center = (r.center * (r.parts.length - 1) + c) / r.parts.length; r.h = Math.max(r.h, h); }
    }
    return rs.map(r => r.parts.sort((a, b) => a.left - b.left).map(p => String(p.text).trim()).join("  "));
  }

  // prix en fin de ligne, suivi parfois du code TVA (« A », lu aussi « À »)
  const priceAtEnd = /(-?\d{1,4})\s?[,.]\s?(\d{2})\s*[%|]?\s*(?:€|EUR|E)?\s*(?:[\p{L}0-9*]{1,2})?\s*$/iu;
  // 2.9.21 : « 4X1.75L » est une contenance, pas 4 pièces
  const qtyTimes = /(\d{1,3})\s*[xX*×kK]\s*(\d{1,4})\s?[,.]\s?(\d{2})(?!\s?(?:kg|gr?|[cm]?l)\b)/i;
  // 3.1.0 : « 2 x 7,50 EUR » : la monnaie en lettres n'est pas un nom de produit
  const eurWord = /(?<![\p{L}0-9])(?:EUR|EUROS)(?![\p{L}0-9])/giu;
  // 2.9.4 : poids d'un article pesé, « 0,850 kg x 2,49 €/kg » ou « 1,120kg » (3 décimales : pesée, pas une contenance « 1,5L »)
  const weightRe = /(\d{1,3})\s?[,.]\s?(\d{1,3})\s*(kg|l)\b(\s*[xX*×]\s*(\d{1,4}\s?[,.]\s?\d{2})\s*(?:€|eur|e)?\s*(?:\/\s*(?:kg|l)\b)?)?/i;
  /** Poids lu dans s : { index, len, w, u } ou null (comme Receipt.weightOf). */
  const weightOf = s => {
    const m = weightRe.exec(s); if (!m) return null;
    if (m[2].length !== 3 && !(m[4] || "").trim()) return null;
    const w = parseFloat(m[1] + "." + m[2]); if (!(w > 0)) return null;
    return { index: m.index, len: m[0].length, w, u: m[3].toLowerCase(), up: parseFloat((m[5] || "").replace(/ /g, "").replace(",", ".")) || 0 };
  };
  const cut = (s, o) => s.slice(0, o.index) + s.slice(o.index + o.len);
  /** Prix d'un paquet (2.9.4) : 8,00 € pour 2 → 4,00 € ; 3.1.0 : article pesé, prix au kilo. l : { price, qty, w, up } ou { p, q, w, up }. */
  const each = l => {
    const p = l.price ?? l.p, q = l.qty ?? l.q ?? 1;
    if (l.w > 0) return l.up > 0 && Math.abs(l.up * l.w - p) <= Math.max(0.02, p * 0.02) ? l.up : p / l.w;
    return q > 1 ? p / q : p;
  };
  /** Ce que vaut each : « piece » (le paquet), « kg » ou « l ». */
  const unitOf = l => l.w > 0 ? (l.u === "l" ? "l" : "kg") : "piece";
  const contentRe = /(?:(?<![\d.,])(\d{1,3})\s?[xX*×]\s?)?(?<![\d.,])(\d{1,4}(?:[.,]\d{1,3})?)\s?(kg|gr?|[cm]?l)\b/i;
  /** 3.1.0 : contenance écrite dans un nom : « 250G » → [0.25, "kg"], « 6X1.5L » → [9, "l"]. */
  const content = s => {
    const m = contentRe.exec(s); if (!m) return null;
    const n = parseFloat(m[2].replace(",", ".")) * (parseInt(m[1], 10) || 1), k = m[3].toLowerCase();
    const r = k === "kg" ? [n, "kg"] : k[0] === "g" ? [n / 1000, "kg"] : [k === "l" ? n : k === "cl" ? n / 100 : n / 1000, "l"];
    return r[0] > 0 ? r : null;
  };
  /** 3.1.0, comme Receipt.inUnitOf : article compté en paquets rapproché d'un produit en kilos ou en litres. ln : { n, p, q, w }. */
  const inUnitOf = (ln, x) => {
    if (ln.w > 0 || x.unit === "piece") return ln;
    const c = content(ln.n), w = c && c[1] === x.unit ? c[0] * (ln.q || 1) : +x.qty;
    return w > 0 ? Object.assign({}, ln, { w, u: x.unit }) : ln;
  };
  const dateRe = /\b(\d{2})[/.-](\d{2})[/.-](\d{2}|\d{4})\b/;
  const NOT_ITEM = ["total", "sous total", "s total", "stotal", "tva", "cb", "carte", "especes", "espece", "rendu", "monnaie", "montant", "a payer",
    "net", "remise", "reduction", "fidelite", "avantage", "cagnotte", "ticket", "merci", "siret", "tel", "telephone", "articles",
    "article", "nombre", "solde", "paiement", "bancaire", "debit", "credit", "euros", "ht", "ttc", "taux", "base", "caisse",
    "magasin", "avoir", "economie", "economies", "points", "client", "visa", "mastercard", "sans contact", "transaction",
    "rcs", "naf", "ape", "www", "http", "horaires", "ouvert", "du lundi", "bienvenue", "a bientot", "date", "heure", "operation",
    "bon", "bons", "immediat", "reste"];
  const STOP = new Set(["de", "du", "des", "la", "le", "les", "au", "aux", "et", "en", "a", "x", "pcs", "kg", "gr", "g", "cl", "ml", "l"]);
  const notItem = n => { const f = " " + words(n).join(" ") + " "; return NOT_ITEM.some(w => f.includes(" " + w + " ")); };
  const trimCh = (s, chs) => { let a = 0, b = s.length; while (a < b && chs.includes(s[a])) a++; while (b > a && chs.includes(s[b - 1])) b--; return s.slice(a, b); };

  /** Lignes → { lines: [{ name, price, raw, qty }], date: "jj/mm/aaaa" | null, total, count, skipped } (2.7.6 : total, nombre d'articles, lignes écartées). */
  // isFruit(nom) : 3.1.0 : fruit ou légume dont le ticket indique le grammage : compté en kilos, prix au kilo
  function parse(rowsIn, isFruit) {
    let date = null, pending = null, total = null, count = null;
    const out = [], skipped = [];
    for (const raw0 of rowsIn) {
      const raw = String(raw0).replace(/ /g, " ").trim();
      if (date == null) { const m = dateRe.exec(raw); if (m) { const y = m[3].length === 2 ? "20" + m[3] : m[3]; if (+m[1] >= 1 && +m[1] <= 31 && +m[2] >= 1 && +m[2] <= 12 && +y >= 2000 && +y <= 2100) date = `${m[1]}/${m[2]}/${y}`; } }
      const m = priceAtEnd.exec(raw);
      if (!m) {
        // 2.9.4 : poids seul sous un article qui a déjà son prix (« 1,234 kg x 1,99 €/kg »)
        const wo = weightOf(raw);
        if (wo && letters(cut(raw, wo)) < 3) {
          const l = out[out.length - 1];
          if (l && !(l.w > 0) && (l.qty || 1) === 1) out[out.length - 1] = Object.assign({}, l, { w: wo.w, u: wo.u, up: wo.up, raw: l.raw + " / " + raw });
          pending = null; continue;
        }
        const n = trimCh(raw, " -*:.>»").replace(/\s{2,}/g, " ");
        pending = letters(n) >= 3 && !notItem(n) && !dateRe.test(n) ? n : null;
        continue;
      }
      const price = parseFloat(m[1] + "." + m[2]); if (isNaN(price)) continue;
      let name = raw.slice(0, m.index).trim();
      // 2.9.4 : article pesé : le poids est retiré du nom, le prix de la ligne vaut pour ce poids
      const wo = weightOf(name);
      if (wo) name = cut(name, wo).trim();
      const wu = wo ? { w: wo.w, u: wo.u, up: wo.up } : {};
      const q = wo ? null : qtyTimes.exec(name);
      if (q) name = (name.slice(0, q.index) + name.slice(q.index + q[0].length)).trim();
      name = trimCh(name.replace(eurWord, " "), " -*:.€").replace(/\s{2,}/g, " ");
      // 2.7.5 : après la ligne TOTAL, plus aucun article (paiement, TVA, bons de réduction…)
      const all = " " + words(raw.slice(0, m.index)).join(" ") + " ";
      const ws = all.trim().split(" ");
      if ((all.includes(" total ") && !all.includes(" sous total ") && !all.includes(" s total ")) ||
        (ws.some(w => w.startsWith("tot")) && ws.some(w => w.includes("rtic")))) { // « Tots! 53 érticlgs » mal lu
        total = price; const c = /(\d+)\s*\S*rtic/.exec(all); count = c ? parseInt(c[1], 10) : null;
        break;
      }
      if (price <= 0) { skipped.push({ name: name || raw, price: -Math.abs(price), raw, qty: 1 }); continue; }
      const n = q ? Math.min(99, Math.max(1, parseInt(q[1], 10) || 1)) : 1;
      if (letters(name) < 3) {
        if (pending) out.push(Object.assign({ name: pending, price, raw: pending + " / " + raw, qty: n }, wu));
        else if (q && out.length) { const l = out[out.length - 1]; out[out.length - 1] = { name: l.name, price, raw: l.raw + " / " + raw, qty: n }; }
        else skipped.push({ name: raw, price, raw, qty: 1 });
        pending = null; continue;
      }
      pending = null;
      if (notItem(name)) { skipped.push({ name, price, raw, qty: 1 }); continue; }
      out.push(Object.assign({ name, price, raw, qty: n }, wu));
    }
    const weighed = l => { const c = !(l.w > 0) && isFruit && isFruit(niceName(l.name)) && content(l.name); return c && c[1] === "kg" ? Object.assign({}, l, { w: c[0] * l.qty, u: "kg" }) : l; };
    return { lines: out.map(weighed), date, total, count, skipped };
  }

  // 2.7.6 : sans poids, contenances ni codes de lot, sans virgules (comme Receipt.niceName)
  const niceName = s => {
    const toks = String(s).replace(/[,;()|]/g, " ").split(/\s+/).filter(t => t.trim());
    const kept = toks.filter((t, i) => { const bare = trimCh(t, ".+-*/'"); if (!bare) return false; if (i === 0 && /^\d+$/.test(bare)) return true; return !/\d/.test(bare); })
      .map(t => trimCh(t, "+-*.'")).filter(Boolean);
    const t = (kept.length ? kept : toks).join(" ").toLowerCase().trim();
    return t.charAt(0).toUpperCase() + t.slice(1);
  };
  // 2.7.8 : « Prix au 11/12/2026 chez Leclerc : 3,50 € » (magasin facultatif)
  const priceNote = (price, date, store) => { const c = Math.round(price * 100), at = String(store || "").trim() ? ` chez ${String(store).trim()}` : ""; return `Prix au ${date}${at} : ${Math.floor(c / 100)},${String(c % 100).padStart(2, "0")} €`; };
  function score(itemName, ticketName) {
    const a = words(itemName).filter(w => !STOP.has(w) && w.length >= 2), b = words(ticketName).filter(w => !STOP.has(w) && w.length >= 2);
    if (!a.length || !b.length) return 0;
    const match = (x, y) => x === y || (Math.min(x.length, y.length) >= 3 && (x.startsWith(y) || y.startsWith(x))) ||
      (x.length >= 4 && y.length >= 4 && ((x.endsWith("s") && x.slice(0, -1) === y) || (y.endsWith("s") && y.slice(0, -1) === x)));
    return a.filter(x => b.some(y => match(x, y))).length / a.length;
  }
  function clean(name) {
    const l = letters(name);
    const odd = [...name].filter(c => !/[\p{L}\p{N}]/u.test(c) && !" '-./%,+()".includes(c)).length;
    return l >= 3 && l >= name.replace(/ /g, "").length * 0.5 && odd <= 1;
  }
  /** Propositions { line, itemId, name, sure } (cart : produits pris { id, name }). */
  function propose(read, cart) {
    const pairs = [];
    read.lines.forEach((l, i) => cart.forEach(x => { const s = score(x.name, l.name); if (s >= 0.5) pairs.push([i, x, s]); }));
    pairs.sort((a, b) => b[2] - a[2]);
    const byLine = new Map(), used = new Set();
    for (const [i, x, s] of pairs) if (!byLine.has(i) && !used.has(x.id)) { byLine.set(i, [x, s]); used.add(x.id); }
    return read.lines.map((l, i) => {
      const m = byLine.get(i);
      if (m) return { line: l, itemId: m[0].id, name: m[0].name, sure: m[1] >= 0.999 };
      // 2.7.6 : nouveau produit sûr s'il est bien lu, sauf s'il ressemble à moitié à un produit pris resté sans ticket
      const half = cart.some(x => !used.has(x.id) && score(x.name, l.name) >= 0.3);
      return { line: l, itemId: null, name: niceName(l.name), sure: clean(l.name) && !half };
    });
  }

  // ---------- Correspondances (2.7.8), comme Receipt.matchRows / rank / replacedNames ----------
  // ligne : { it, l, ln: { n, p, raw, q }, n, pr, on, v, f, o, a, no } (même JSON que l'op « match » du téléphone)
  const isPair = r => !!r.it && !r.f && !!r.ln;
  const leftOnly = r => !!r.it && !r.f && !r.ln;
  const rightOnly = r => !!r.ln && (!r.it || !!r.f);
  // 2.7.11 : nom gardé = côté coché (k « L » = le mien, sinon celui du ticket)
  const kept = r => isPair(r) && r.k === "L" ? r.l : r.n;
  const rank = r => isPair(r) ? 1000 - (r.pr || 0) : leftOnly(r) ? 2000 : 3000;
  function matchRows(read, cart) {
    const pairs = [];
    read.lines.forEach((l, i) => cart.forEach(x => { const s = score(x.name, l.name); if (s >= 0.33) pairs.push([i, x, s]); }));
    pairs.sort((a, b) => b[2] - a[2]);
    const byLine = new Map(), used = new Set();
    for (const [i, x, s] of pairs) if (!byLine.has(i) && !used.has(x.id)) { byLine.set(i, [x, s]); used.add(x.id); }
    const ln = l => Object.assign({ n: l.name, p: l.price, raw: l.raw || "", q: l.qty || 1 }, l.w > 0 ? Object.assign({ w: l.w, u: l.u }, l.up > 0 ? { up: l.up } : {}) : {});
    const out = read.lines.map((l, i) => {
      const m = byLine.get(i), nice = niceName(l.name) || "Article";
      if (m) { const pr = Math.min(100, Math.max(1, Math.round(m[1] * 100))); return { it: m[0].id, l: m[0].name, ln: ln(l), n: nice, pr, on: pr >= 80, v: false }; }
      return { l: "", ln: ln(l), n: nice, pr: 0, on: clean(l.name), v: false };
    });
    return out.concat(cart.filter(x => !used.has(x.id)).map(x => ({ it: x.id, l: x.name, n: "", pr: 0, on: false, v: false })));
  }
  /** Anciens noms remplacés par ceux d'un ticket (plus proposés à la saisie) et noms qui les remplacent, normalisés par norm. */
  function replacedNames(matches, norm) {
    const gone = new Set(), now = new Set();
    for (const m of matches) for (const r of (m.rows || [])) if (r.v && !r.f && r.o && r.a) { const o = norm(r.o), a = norm(r.a); if (o !== a) { gone.add(o); now.add(a); } }
    return [gone, now];
  }

  const api = { each, unitOf, content, inUnitOf, rows, parse, propose, priceNote, niceName, score, matchRows, rank, kept, isPair, leftOnly, rightOnly, replacedNames };
  G.LUReceipt = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
