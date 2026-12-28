// Mise en forme des notes (2.7.9) : Markdown léger rangé tel quel dans le texte de la note.
// Même logique que shared/.../ui/NoteFormat.kt (téléphone) : garder les deux identiques.
// **gras**  *italique*  __souligné__  ~~barré~~  ==surligné==  [texte](adresse)
// En début de ligne : "# " titre, "- " puce, "1. " numéro, "- [ ] " / "- [x] " case à cocher.
// Sous-puces (2.8.5) : 2, 4 ou 6 espaces avant une puce, un numéro ou une case = niveau 1, 2 ou 3.
// Couleur du texte (2.9.28) : {!|rouge|}  {%|orange|}  {&|vert|}  {?|bleu|}  {^|violet|}  {+|rose|}  {-|gris|} ; noir = aucun signe.
(function (root) {
  "use strict";
  const INLINE = [ // ordre : lien d'abord (l'adresse ne doit pas être lue comme mise en forme), puis ** avant *
    ["b", "**"], ["u", "__"], ["s", "~~"], ["h", "=="], ["i", "*"],
  ];
  const MARK = {}; INLINE.forEach(([k, m]) => MARK[k] = m);
  /** Couleurs du texte : signe → couleur (dans l'ordre de la rangée, après le noir). */
  const COLORS = { "!": "#E03131", "%": "#F76707", "&": "#2F9E44", "?": "#1C7ED6", "^": "#7048E8", "+": "#E64980", "-": "#868E96" };
  const LINE = /^((?:  ){0,3})(# |- \[[ xX]\] |[-*] |\d{1,3}\. )/;
  const IND = "  ";

  /** Préfixe de ligne : {kind: "h"|"c"|"x"|"ul"|"ol", len (retrait compris), ind (retrait)} ou null. */
  function prefix(line) {
    const m = LINE.exec(line);
    if (!m) return null;
    const ind = m[1].length, p = m[2];
    if (ind && p === "# ") return null;
    const kind = p === "# " ? "h" : p.startsWith("- [") ? (p[3] === " " ? "c" : "x") : /\d/.test(p[0]) ? "ol" : "ul";
    return { kind, len: ind + p.length, ind };
  }

  function lines(t) { // [{start, end}] (end = avant le \n)
    const r = []; let s = 0;
    for (;;) { const k = t.indexOf("\n", s); if (k < 0) { r.push({ start: s, end: t.length }); return r } r.push({ start: s, end: k }); s = k + 1 }
  }

  /**
   * Analyse : spans [{k, s, e}] (contenu mis en forme, k = b,i,u,s,h,a(lien)), marks [[s,e]] (signes à cacher),
   * lns [{start,end,kind,len}], links [{s,e,url,ms,me}] (ms..me = tout le lien, signes compris).
   */
  function parse(t) {
    const spans = [], marks = [], lns = [], links = [], empties = [];
    for (const L of lines(t)) {
      const line = t.slice(L.start, L.end);
      const p = prefix(line);
      lns.push({ start: L.start, end: L.end, kind: p ? p.kind : null, len: p ? p.len : 0, ind: p ? p.ind : 0, ps: L.start + (p ? p.ind : 0) });
      const off = L.start + (p ? p.len : 0);
      let m = line.slice(p ? p.len : 0); // texte masqué au fur et à mesure (signes déjà pris → \u0001)
      const re = /\[([^\]\n]+)\]\(([^)\s]+)\)/g; let x;
      while ((x = re.exec(m))) {
        const s = off + x.index, e = s + x[0].length, te = s + 1 + x[1].length;
        spans.push({ k: "a", s: s + 1, e: te }); marks.push([s, s + 1], [te, e]);
        links.push({ s: s + 1, e: te, url: x[2], ms: s, me: e });
        m = m.slice(0, x.index) + "\u0001" + x[1] + "\u0001".repeat(e - te) + m.slice(x.index + x[0].length);
      }
      const blank = (re, f) => { m = m.replace(re, (x0, ...a) => { const i = a[a.length - 2]; if (f && !f(x0, i)) return x0; empties.push([off + i, off + i + x0.length]); return "\u0001".repeat(x0.length); }); };
      blank(/\{[!%&?^+\-]\|\|\}/g); // couleur en attente
      blank(/(?<!\*)\*{6}(?!\*)/g); // gras et italique en attente ensemble
      for (const [k, mk] of INLINE) {
        // mise en forme en attente (« **** ») hors d'un passage du même genre : à part, sinon elle s'accroche au passage suivant
        if (k !== "i") { let open = false; blank(new RegExp("\\" + mk[0] + "+", "g"), (r, i) => {
          if (r.length === 4) return !open;
          if (r.length === 2 || r.length === 3) { if (open) open = false; else if (/\S/.test(m[i + r.length] || "")) open = true; }
        }); }
        const q = mk.replace(/[*~=]/g, c => "\\" + c);
        const re2 = k === "i"
          ? /(^|[^*])\*(?=[^\s*])([^*\n]*?[^\s*]|[^*\n]*?\s(?=\*(?:$|[\s\u0001|])))\*(?!\*)/g
          : new RegExp(q + "(?=\\S)(.+?)" + q, "g"); // espace à la fin admise : on la tape avant le mot suivant
        while ((x = re2.exec(m))) {
          const lead = k === "i" ? x[1].length : 0;
          const s = off + x.index + lead, inner = x[k === "i" ? 2 : 1];
          const e = s + mk.length * 2 + inner.length;
          spans.push({ k, s: s + mk.length, e: e - mk.length }); marks.push([s, s + mk.length], [e - mk.length, e]);
          const st = x.index + lead;
          m = m.slice(0, st) + "\u0001".repeat(mk.length) + inner + "\u0001".repeat(mk.length) + m.slice(st + mk.length * 2 + inner.length);
          re2.lastIndex = st + mk.length * 2 + inner.length;
        }
      }
      // couleurs (2.9.28), en dernier : elles peuvent entourer ou croiser les autres passages
      m = m.replace(/\{([!%&?^+\-])\|(.+?)\|\}/g, (x0, c, inner, i) => {
        const s = off + i, e = s + x0.length;
        spans.push({ k: "#" + c, s: s + 3, e: e - 2 }); marks.push([s, s + 3], [e - 2, e]);
        return "\u0001\u0001\u0001" + inner + "\u0001\u0001";
      });
      // paires vides (mise en forme en attente, 2.7.10) : cachées aussi
      for (const [, mk] of INLINE) {
        const pair = mk + mk;
        for (let i = m.indexOf(pair); i >= 0; i = m.indexOf(pair, i + pair.length)) {
          if (mk === "*" && (m[i - 1] === "*" || m[i + 2] === "*")) continue;
          empties.push([off + i, off + i + pair.length]);
          m = m.slice(0, i) + "\u0001".repeat(pair.length) + m.slice(i + pair.length);
        }
      }
    }
    return { spans, marks, lns, links, empties };
  }

  /** Texte sans les signes, pour les aperçus (puces et cases montrées). */
  function plain(t) {
    const { marks, lns, empties } = parse(t);
    const hide = new Uint8Array(t.length);
    for (const [s, e] of marks.concat(empties)) for (let i = s; i < e; i++) hide[i] = 1;
    let out = "";
    for (const L of lns) {
      if (out) out += "\n";
      let pre = "", from = L.start;
      if (L.kind) { pre = "   ".repeat(L.ind / 2) + (L.kind === "h" ? "" : L.kind === "ul" ? (L.ind ? "◦ " : "• ") : L.kind === "c" ? "☐ " : L.kind === "x" ? "☑ " : t.slice(L.ps, L.start + L.len)); from = L.start + L.len }
      out += pre;
      for (let i = from; i < L.end; i++) if (!hide[i]) out += t[i];
    }
    return out;
  }

  // ------------------------------------------------------------------ modifications (texte + sélection)
  // Chaque fonction rend {t, s, e}.
  const isWord = c => !!c && /[\p{L}\p{N}'’-]/u.test(c);

  function inside(p, sp, s, e) { return sp.s <= s && e <= sp.e }

  /** Gras, italique, souligné, barré, surligné : met ou retire. */
  function toggleInline(t, s, e, k) {
    const mk = MARK[k], n = mk.length;
    const P = parse(t), bx = s === e && box(t, s);
    if (bx) { // plusieurs mises en forme en attente ensemble : les signes sont réécrits
      const ks = bx.k.includes(k) ? bx.k.filter(x => x !== k) : bx.k.concat(k), all = INLINE.filter(([x]) => ks.includes(x)).map(x => x[1]);
      const c = ks.find(x => x[0] === "#"), o = all.join("") + (c ? "{" + c[1] + "|" : ""), z = (c ? "|}" : "") + all.reverse().join("");
      return { t: t.slice(0, bx.a) + o + z + t.slice(bx.b), s: bx.a + o.length, e: bx.a + o.length };
    }
    // déjà dans un passage de ce type : on retire ses signes
    const sp = P.spans.find(x => x.k === k && inside(P, x, s, e));
    if (sp && s === e) {
      // fin de plusieurs passages à la fois (gras et italique, couleur…) : celui-ci s'arrête, les autres continuent
      if (s < sp.e && blind(t, s, sp.e)) {
        const c = mk + (k === "i" && t[s] === "*" ? "\u200B" : "");
        return { t: t.slice(0, s) + c + t.slice(s, sp.e) + t.slice(sp.e + n), s: s + c.length, e: s + c.length };
      }
      if (s === sp.e) return { t, s: sp.e + n, e: sp.e + n }; // fin du passage : la suite n'est plus en gras
      if (s === sp.s) return { t, s: sp.s - n, e: sp.s - n };
      // milieu : coupé en deux (italique : un espace invisible sépare « *a* » de « *b* », sinon « ** » serait lu comme du gras)
      const cut = k === "i" ? "*\u200B*" : mk + mk;
      return { t: t.slice(0, s) + cut + t.slice(s), s: s + n, e: s + n };
    }
    if (sp) {
      const t2 = t.slice(0, sp.s - n) + t.slice(sp.s, sp.e) + t.slice(sp.e + n);
      const mp = o => o <= sp.s - n ? o : o <= sp.s ? sp.s - n : o <= sp.e ? o - n : o <= sp.e + n ? sp.e - n : o - 2 * n;
      return { t: t2, s: mp(s), e: mp(e) };
    }
    if (s === e) { // curseur seul (2.7.10, comme Word) : agit sur ce qui sera tapé ensuite
      // juste à côté d'un passage du même genre : on y rentre
      const near = P.spans.find(x => x.k === k && (x.e + n === s || x.s - n === s)); if (near) { const c = near.e + n === s ? near.e : near.s; return { t, s: c, e: c }; }
      if (pend(t, s, mk)) // mise en forme en attente : annulée
        return { t: t.slice(0, s - n) + t.slice(s + n), s: s - n, e: s - n };
      return { t: t.slice(0, s) + mk + mk + t.slice(s), s: s + n, e: s + n };
    }
    return wrap(t, s, e, mk);
  }

  /** Rien de visible entre [a] et [b] : seulement des signes cachés. */
  const blind = (t, a, b) => { const h = hidden(t); for (let i = a; i < b; i++) if (!h[i]) return false; return true; };

  /** Entoure chaque ligne de la sélection (sans les espaces du bord ni le préfixe de ligne). */
  function wrap(t, s, e, mk) {
    const n = mk.length; let out = "", last = 0, first = -1, end = -1;
    for (const L of parse(t).lns) {
      let a = Math.max(s, L.start + L.len), b = Math.min(e, L.end);
      while (a < b && /\s/.test(t[a])) a++;
      while (b > a && /\s/.test(t[b - 1])) b--;
      if (a >= b || blind(t, a, b)) continue;
      out += t.slice(last, a) + mk;
      if (first < 0) first = out.length;
      out += t.slice(a, b); end = out.length; out += mk; last = b;
    }
    if (first < 0) return { t, s, e };
    out += t.slice(last);
    return { t: out, s: first, e: end };
  }

  const PRE = { h: "# ", ul: "- ", c: "- [ ] ", ol: "1. " };

  /** Titre, puces, numéros, cases à cocher : sur toutes les lignes de la sélection. */
  function toggleLine(t, s, e, kind) {
    const P = parse(t);
    const sel = P.lns.filter(L => L.end >= s && L.start <= e);
    const touched = sel.length ? sel : [P.lns[P.lns.length - 1]];
    const same = k => k === kind || (kind === "c" && k === "x");
    const off = touched.every(L => same(L.kind));
    let out = "", last = 0, num = 1; const deltas = [];
    for (const L of touched) {
      // retrait gardé d'un genre de liste à l'autre ; retiré avec la liste ou pour un titre
      const ind = off || kind === "h" || !L.kind ? "" : t.slice(L.start, L.ps);
      const np = ind + (off ? "" : kind === "ol" ? (num++) + ". " : PRE[kind]);
      out += t.slice(last, L.start) + np; last = L.start + L.len;
      deltas.push({ at: L.start, old: L.len, d: np.length - L.len, nl: np.length });
    }
    out += t.slice(last);
    const mp = o => { let r = o; for (const D of deltas) { if (o >= D.at + D.old) r += D.d; else if (o >= D.at) r = r - (o - D.at) + D.nl } return r };
    return { t: out, s: mp(s), e: mp(e) };
  }

  /** Effacer la mise en forme : signes des passages touchés et préfixes des lignes touchées. */
  function clear(t, s, e) {
    const P = parse(t);
    const kill = new Uint8Array(t.length + 1);
    const hit = x => x.s <= Math.max(e, s) && x.e >= s;
    P.spans.forEach((x, i) => { if (hit(x)) { const a = P.marks[i * 2], b = P.marks[i * 2 + 1]; for (const [u, v] of [a, b]) for (let j = u; j < v; j++) kill[j] = 1 } });
    for (const L of P.lns) if (L.kind && L.end >= s && L.start <= e) for (let j = L.start; j < L.start + L.len; j++) kill[j] = 1;
    let out = ""; const mp = o => { let r = o; for (let j = 0; j < o; j++) if (kill[j]) r--; return r };
    for (let j = 0; j < t.length; j++) if (!kill[j]) out += t[j];
    return { t: out, s: mp(s), e: mp(e) };
  }

  /** Lien autour de la sélection ou du curseur. */
  function linkAt(t, s, e) { return parse(t).links.find(l => l.ms <= s && e <= l.me) || null }
  function setLink(t, s, e, text, url) {
    const L = linkAt(t, s, e);
    if (L) { // modifier ou retirer (url vide)
      const label = text || t.slice(L.s, L.e);
      const rep = url ? "[" + label + "](" + url + ")" : label;
      const t2 = t.slice(0, L.ms) + rep + t.slice(L.me);
      return { t: t2, s: L.ms + rep.length, e: L.ms + rep.length };
    }
    if (!url) return { t, s, e };
    const label = (text || t.slice(s, e) || url).replace(/\n/g, " ");
    const rep = "[" + label + "](" + url + ")";
    return { t: t.slice(0, s) + rep + t.slice(e), s: s + rep.length, e: s + rep.length };
  }

  /** Passages ouverts en [s] (mise en forme en attente comprise) : signes qui les ferment et qui les rouvrent. */
  function brk(t, s) {
    const P = parse(t), L = [];
    P.spans.forEach((x, i) => { if (x.k !== "a" && x.s <= s && s <= x.e) L.push([P.marks[2 * i], P.marks[2 * i + 1]]); });
    for (const [a, b] of P.empties) if (a < s && s < b) L.push([[a, s], [s, b]]);
    const cut = (j) => L.map(x => x[j]).sort((x, y) => x[0] - y[0]).map(([a, b]) => t.slice(a, b)).join("");
    return { o: cut(0), c: cut(1) };
  }

  /** Mise en forme en attente autour du curseur : début, fin et genres (« b », « #! »…) ; null s'il n'y en a pas. */
  function box(t, s) {
    const P = parse(t), E = P.empties.find(([a, b]) => s === a + (t[a] === "{" ? 3 : (b - a) / 2));
    if (!E) return null;
    let [a, b] = E; const k = t[a] === "{" ? ["#" + t[a + 1]] : b - a === 6 ? ["b", "i"] : [INLINE.find(x => x[1] === t.slice(a, s))[0]];
    for (let more = true; more;) {
      more = false;
      P.spans.forEach((x, i) => {
        if (x.k === "a" || k.includes(x.k)) return;
        const o = P.marks[2 * i], c = P.marks[2 * i + 1];
        if (o[1] === a && c[0] === b) { a = o[0]; b = c[1]; k.push(x.k); more = true; }
      });
    }
    return { a, b, k };
  }

  /** Curseur tombé au milieu d'un signe caché : ramené du côté du texte mis en forme. */
  function snap(t, s) {
    const P = parse(t);
    for (let i = 0; i < P.marks.length; i++) { const [a, b] = P.marks[i]; if (a < s && s < b) return i % 2 ? a : b; }
    for (const [a, b] of P.empties) if (a < s && s < b) return a + (t[a] === "{" ? 3 : (b - a) / 2);
    return s;
  }

  /**
   * Frappe, effacement ou collage (2.9.28) : [o] devient [n], curseur en [c] ([os] = curseur ou début de sélection d'avant).
   * Les signes cachés ne sont jamais effacés à moitié : c'est le texte visible qui part. Un retour à la ligne collé ferme et rouvre
   * les passages ouverts. Rend null quand il n'y a rien à corriger.
   */
  function typed(o, n, os, c) {
    const suf = n.length - c;
    if (suf > o.length || o.slice(o.length - suf) !== n.slice(c)) return null;
    const b = o.length - suf; let a = 0; while (a < Math.min(c, b) && o[a] === n[a]) a++;
    const x = n.slice(a, c), P = parse(o), M = new Uint8Array(o.length + 1);
    for (const [i, j] of P.marks.concat(P.empties)) for (let k = i; k < j; k++) M[k] = 1;
    let hit = 0, all = b > a; for (let k = a; k < b; k++) if (M[k]) hit = 1; else all = false;
    let t = o.slice(0, a) + o.slice(b), s = a;
    if (hit) {
      const kill = new Uint8Array(o.length + 1);
      if (all && !x) { // seul un signe caché a été effacé : c'est la lettre d'à côté qui doit partir
        const L = P.lns.find(l => l.start <= a && a <= l.end);
        let q;
        if (os <= a) { q = b; while (q < o.length && M[q]) q++; if (q >= o.length) return { t: o, s: a, e: a }; }
        else {
          q = a - 1; while (q >= L.start + L.len && M[q]) q--;
          if (q < L.start + L.len) { if (L.kind) return backspace(o, L.start + L.len); q = L.start - 1; if (q < 0) return { t: o, s: b, e: b }; }
        }
        kill[q] = 1; s = os <= a ? a : q;
      } else for (let k = a; k < b; k++) if (!M[k]) kill[k] = 1;
      // lien dont tout le texte est parti : retiré en entier
      for (const l of P.links) { let left = false; for (let k = l.s; k < l.e; k++) if (!kill[k] && !M[k]) left = true; if (!left && !(x && l.s <= a && a <= l.e)) for (let k = l.ms; k < l.me; k++) kill[k] = 1; }
      let r = 0; t = ""; for (let k = 0; k < o.length; k++) { if (k === s) r = t.length; if (!kill[k]) t += o[k]; }
      s = s >= o.length ? t.length : r;
    } else if (!x && b > a && /[ \t]/.test(t[s] || "")) { // premier mot d'un passage effacé : l'espace qui reste passe devant les signes
      let j = a; for (let more = true; more;) { more = false; P.spans.forEach((y, i) => { const m = P.marks[2 * i]; if (y.k !== "a" && y.k[0] !== "#" && m[1] === j) { j = m[0]; more = true; } }); }
      if (j < a) { let z = s; while (/[ \t]/.test(t[z] || "")) z++; if (z < t.length && !(t[z] in { "*": 1, "_": 1, "~": 1, "=": 1, "\n": 1 })) return { t: t.slice(0, j) + t.slice(s, z) + t.slice(j, s) + t.slice(z), s: j, e: j }; }
    }
    // espace tapée en premier dans une mise en forme en attente : elle passe devant les signes
    if (/^[^\S\n]$/.test(x)) {
      const E = box(t, s);
      if (E && E.k.some(q => q[0] !== "#")) return { t: t.slice(0, E.a) + x + t.slice(E.a), s: s + 1, e: s + 1 };
    }
    if (!hit && !x.includes("\n")) return null;
    if (!x.includes("\n")) return { t: t.slice(0, s) + x + t.slice(s), s: s + x.length, e: s + x.length };
    const B = brk(t, s); if (!hit && !B.o) return null;
    const y = x.replace(/\n/g, () => B.c + "\n" + B.o);
    return { t: t.slice(0, s) + y + t.slice(s), s: s + y.length, e: s + y.length };
  }

  /**
   * Couleur du texte (2.9.28) : [c] = signe de COLORS, "" = noir. Sélection : elle change de couleur ;
   * curseur seul : agit sur ce qui sera tapé ensuite.
   */
  function setColor(t, s, e, c) {
    const P = parse(t), op = c ? "{" + c + "|" : "", cl = c ? "|}" : "";
    const put = (k, l, r) => ({ t: t.slice(0, k) + l + op + cl + r + t.slice(k), s: k + l.length + op.length, e: k + l.length + op.length });
    if (s === e) {
      if (colPend(t, s)) return { t: t.slice(0, s - 3) + op + cl + t.slice(s + 2), s: s - 3 + op.length, e: s - 3 + op.length };
      const x = P.spans.find(x => x.k[0] === "#" && x.s <= s && s <= x.e);
      if (!x) return c ? put(s, "", "") : { t, s, e };
      if (x.k === "#" + c) return { t, s, e };
      if (s === x.e) return put(x.e + 2, "", "");
      if (s === x.s) return put(x.s - 3, "", "");
      return put(s, "|}", t.slice(x.s - 3, x.s));
    }
    // couleur de chaque caractère, sans les signes de couleur ; puis tout est réécrit
    const col = new Array(t.length).fill(""), skip = new Uint8Array(t.length);
    P.spans.forEach((x, i) => {
      if (x.k[0] === "#") { for (let k = x.s; k < x.e; k++) col[k] = x.k[1]; for (const [a, b] of [P.marks[2 * i], P.marks[2 * i + 1]]) for (let k = a; k < b; k++) skip[k] = 1; }
      else for (const [a, b] of [P.marks[2 * i], P.marks[2 * i + 1]]) { if (a < s && s < b) s = b; if (a < e && e < b) e = a; }
    });
    let out = "", cur = "", first = -1, end = -1;
    const h = hidden(t), to = k => { if (k !== cur) { if (cur) out += "|}"; if (k) out += "{" + k + "|"; cur = k; } };
    for (const L of P.lns) {
      for (let k = L.start; k < L.end; k++) {
        if (skip[k]) continue;
        const body = k >= L.start + L.len, on = body && k >= s && k < e;
        to(!body ? "" : on ? c : col[k]);
        if (on && !h[k] && first < 0) first = out.length;
        out += t[k];
        if (on && !h[k]) end = out.length;
      }
      to(""); if (L.end < t.length) out += "\n";
    }
    return first < 0 ? { t, s, e } : { t: out, s: first, e: end };
  }
  const colPend = (t, s) => s >= 3 && t[s - 3] === "{" && t[s - 2] in COLORS && t[s - 1] === "|" && t.slice(s, s + 2) === "|}";

  /** Entrée dans une liste : la ligne suivante reprend la puce / le numéro / une case vide ; sur une ligne vide, la liste s'arrête. */
  function enter(t, s, e) {
    const P = parse(t);
    const L = P.lns.find(x => x.start <= s && s <= x.end);
    // passages ouverts (gras, couleur…) : fermés avant la ligne, rouverts après (2.9.28)
    const ln = P.links.find(l => l.s <= s && s <= l.e && (s === l.s || s === l.e));
    if (ln && s === e) s = e = s === ln.e ? ln.me : ln.ms;
    const B = brk(t, s);
    const ins = np => { const x = B.c + "\n" + np + B.o; return { t: t.slice(0, s) + x + t.slice(e), s: s + x.length, e: s + x.length }; };
    if (!L || !L.kind || L.kind === "h" || s < L.start + L.len) return ins("");
    const from = L.start + L.len;
    if (L.end === from ? s === L.end : P.empties.some(([a, b]) => a === from && b === L.end)) { // élément vide : une sous-puce remonte d'un niveau, sinon fin de la liste
      if (L.ind) return { t: t.slice(0, L.start) + t.slice(L.start + IND.length), s: s - IND.length, e: s - IND.length };
      return { t: t.slice(0, L.start) + t.slice(from), s: s - L.len, e: s - L.len };
    }
    const np = t.slice(L.start, L.ps) + (L.kind === "ol" ? (parseInt(t.slice(L.ps), 10) + 1) + ". " : L.kind === "ul" ? t.slice(L.ps, L.ps + 2) : "- [ ] ");
    return ins(np);
  }

  /** Curseur posé sur une case (avant le texte) : la coche ou la décoche. Rend null sinon. */
  function tapCheck(t, s) {
    const L = parse(t).lns.find(x => x.start <= s && s <= x.end);
    if (!L || (L.kind !== "c" && L.kind !== "x") || s >= L.start + L.len) return null;
    const r = toggleCheck(t, L.start);
    return { t: r.t, s: r.at + L.ind + 6, e: r.at + L.ind + 6 };
  }

  /** État de la barre : types actifs au curseur / sur la sélection. */
  function active(t, s, e) {
    const P = parse(t), on = {};
    for (const x of P.spans) if (x.s <= s && e <= x.e) on[x.k === "h" ? "hl" : x.k] = true;
    if (s === e) for (const [k, mk] of INLINE) if (pend(t, s, mk)) on[k === "h" ? "hl" : k] = true;
    if (s === e && colPend(t, s)) { for (const k in on) if (k[0] === "#") delete on[k]; on["#" + t[s - 2]] = true; }
    const L = P.lns.find(x => x.start <= s && s <= x.end);
    if (L && L.kind) on[L.kind === "x" ? "c" : L.kind === "h" ? "title" : L.kind] = true;
    return on;
  }

  /** Paire vide « mk|mk » autour du curseur (mise en forme en attente). */
  function pend(t, s, mk) {
    const n = mk.length;
    if (t.slice(s - n, s) !== mk || t.slice(s, s + n) !== mk) return false;
    return mk !== "*" || both(t, s) || (t[s - 2] !== "*" && t[s + 1] !== "*");
  }
  /** Curseur au milieu de « ***|*** » : gras et italique en attente ensemble (2.9.28). */
  const both = (t, s) => t.slice(s - 3, s) === "***" && t.slice(s, s + 3) === "***" && t[s - 4] !== "*" && t[s + 3] !== "*";

  /** Retire les paires vides (« **** », « ** »…) qui ne sont pas autour du curseur [s]. */
  function tidy(t, s, e) {
    for (let again = true; again;) {
      again = false;
      const P = parse(t), marked = new Uint8Array(t.length + 1), hold = s === e && both(t, s);
      const col = P.empties.find(([a]) => t[a] === "{" && !(s === e && s === a + 3));
      if (col) { const [a, b] = col, mp = o => o <= a ? o : o >= b ? o - (b - a) : a; t = t.slice(0, a) + t.slice(b); s = mp(s); e = mp(e); again = true; continue; }
      for (const [a, b] of P.marks) for (let i = a; i < b; i++) marked[i] = 1;
      for (const [, mk] of INLINE) {
        const pair = mk + mk;
        for (let i = t.indexOf(pair); i >= 0; i = t.indexOf(pair, i + 1)) {
          if (mk === "*" && (t[i - 1] === "*" || t[i + 2] === "*")) continue;
          let used = false; for (let j = i; j < i + pair.length; j++) if (marked[j]) used = true;
          if (used || (s === e && s === i + mk.length) || (hold && i < s + 3 && i + pair.length > s - 3)) continue;
          t = t.slice(0, i) + t.slice(i + pair.length);
          const mp = o => o <= i ? o : o >= i + pair.length ? o - pair.length : i;
          s = mp(s); e = mp(e); again = true; break;
        }
        if (again) break;
      }
    }
    return { t, s, e };
  }

  /** Listes numérotées : 1, 2, 3… à la suite (le premier numéro d'une liste est gardé). */
  function renumber(t, s, e) {
    const P = parse(t); let out = "", last = 0; const ds = [];
    const nums = [-1, -1, -1, -1]; // un compteur par niveau de retrait (2.8.5)
    for (const L of P.lns) {
      if (!L.kind || L.kind === "h") { nums.fill(-1); continue; }
      const lv = L.ind / 2;
      for (let k = lv + 1; k < nums.length; k++) nums[k] = -1;
      if (L.kind !== "ol") { nums[lv] = -1; continue; }
      const cur = parseInt(t.slice(L.ps), 10);
      const num = nums[lv] >= 0 ? nums[lv] + 1 : cur; nums[lv] = num;
      if (num === cur) continue;
      const np = num + ". ", old = L.start + L.len - L.ps;
      out += t.slice(last, L.ps) + np; last = L.start + L.len;
      ds.push({ at: L.ps, old, d: np.length - old, nl: np.length });
    }
    if (!ds.length) return { t, s, e };
    out += t.slice(last);
    const mp = o => { let r = o; for (const D of ds) { if (o >= D.at + D.old) r += D.d; else if (o >= D.at) r = r - (o - D.at) + D.nl } return r };
    return { t: out, s: mp(s), e: mp(e) };
  }

  /** Après chaque changement : paires vides retirées, numéros refaits. */
  function fix(t, s, e) { const a = tidy(t, s, e), r = renumber(a.t, a.s, a.e); return { t: r.t, s: snap(r.t, r.s), e: snap(r.t, r.e) }; }

  /** Effacer (retour arrière) juste après une puce, un numéro, une case ou « # » : retire tout le préfixe. */
  function backspace(t, s) {
    const L = parse(t).lns.find(x => x.start <= s && s <= x.end);
    if (!L || !L.kind || s !== L.start + L.len) return null;
    if (L.ind) return { t: t.slice(0, L.start) + t.slice(L.start + IND.length), s: s - IND.length, e: s - IND.length }; // sous-puce : remonte
    return { t: t.slice(0, L.start) + t.slice(L.start + L.len), s: L.start, e: L.start };
  }

  /** Retrait (2.8.5) : dir = 1 → sous-puce (3 niveaux au plus), -1 → remonte ; une ligne simple devient d'abord une puce. */
  function indent(t, s, e, dir) {
    const P = parse(t);
    const sel = P.lns.filter(L => L.end >= s && L.start <= e);
    const touched = sel.length ? sel : [P.lns[P.lns.length - 1]];
    if (dir > 0 && touched.every(L => !L.kind)) return toggleLine(t, s, e, "ul");
    let out = "", last = 0; const ds = [];
    for (const L of touched) {
      if (!L.kind || L.kind === "h") continue;
      if (dir > 0 && L.ind < 6) { out += t.slice(last, L.start) + IND; last = L.start; ds.push([L.start, IND.length]); }
      if (dir < 0 && L.ind > 0) { out += t.slice(last, L.start); last = L.start + IND.length; ds.push([L.start, -IND.length]); }
    }
    if (!ds.length) return { t, s, e };
    out += t.slice(last);
    const mp = o => { let r = o; for (const [at, d] of ds) { if (d > 0 && o >= at) r += d; else if (d < 0 && o >= at - d) r += d; else if (d < 0 && o > at) r -= o - at; } return r };
    return { t: out, s: mp(s), e: mp(e) };
  }

  /** Caractères cachés (signes, préfixes sauf la case) : le curseur les saute. */
  function hidden(t) {
    const P = parse(t), h = new Uint8Array(t.length);
    for (const [a, b] of P.marks.concat(P.empties)) for (let i = a; i < b; i++) h[i] = 1;
    for (const L of P.lns) {
      if (L.kind === "h") { h[L.start] = h[L.start + 1] = 1; }
      if (L.kind === "c" || L.kind === "x") { h[L.ps] = h[L.ps + 1] = h[L.ps + 3] = h[L.ps + 4] = 1; }
    }
    return h;
  }
  /** Un pas du curseur (dir = 1 ou -1) d'un caractère visible, en sautant les caractères cachés. */
  function step(t, s, dir) {
    const h = hidden(t); let p = s;
    if (dir > 0) { while (p < t.length && h[p]) p++; if (p < t.length) p++; }
    else { while (p > 0 && h[p - 1]) p--; if (p > 0) p--; }
    return p;
  }

  /**
   * Coche ou décoche la case de la ligne commençant en [ls] ; comme Google Keep, une case cochée descend
   * sous les cases non cochées de sa liste, une case décochée remonte à la fin des non cochées.
   * Rend aussi [at] = début de la ligne à sa nouvelle place.
   */
  function toggleCheck(t, ls) {
    const P = parse(t), i = P.lns.findIndex(x => x.start === ls);
    const L = P.lns[i]; if (!L || (L.kind !== "c" && L.kind !== "x")) return null;
    const isCk = x => x && (x.kind === "c" || x.kind === "x");
    let a = i, b = i; while (isCk(P.lns[a - 1])) a--; while (isCk(P.lns[b + 1])) b++;
    const txt = x => t.slice(x.start, x.end);
    const me = t.slice(L.start, L.ps) + (L.kind === "c" ? "- [x] " : "- [ ] ") + t.slice(L.ps + 6, L.end);
    const others = P.lns.slice(a, b + 1).filter((x, j) => a + j !== i);
    const open = others.filter(x => x.kind === "c").map(txt), done = others.filter(x => x.kind === "x").map(txt);
    const block = L.kind === "c" ? [...open, me, ...done] : [...open, me, ...done];
    const start = P.lns[a].start, end = P.lns[b].end;
    const at = start + open.reduce((n, x) => n + x.length + 1, 0);
    return { t: t.slice(0, start) + block.join("\n") + t.slice(end), at };
  }

  root.MD = { COLORS, setColor, snap, typed, parse, plain, toggleInline, toggleLine, clear, linkAt, setLink, enter, tapCheck, toggleCheck, active, prefix, tidy, renumber, fix, backspace, step, hidden, indent };
  if (typeof module !== "undefined") module.exports = root.MD;
})(typeof window !== "undefined" ? window : globalThis);
