/*
 * ListUp sur PC : sauvegarde (2.9.11), même fichier .lup que le téléphone (platform/Archive.android.kt et data/Backup.kt).
 *   « LISTUP-SAUVEGARDE-1\n », sel (16 octets), itérations PBKDF2 (entier), puis des morceaux
 *   [dernier ? 1 : 0] [taille] [nonce 12 octets] [AES-256-GCM, 1 Mo au plus], numéro et « dernier » vérifiés.
 *   Contenu compressé (deflate) : suite de [longueur du chemin][chemin][taille][octets], terminée par une longueur 0.
 * L'import ajoute ce qui manque, il n'efface et ne remplace jamais rien.
 */
(function (G) {
  "use strict";
  const LU = G.LU, C = LU._bk;
  const enc = new TextEncoder(), dec = new TextDecoder();
  const MAGIC = enc.encode("LISTUP-SAUVEGARDE-1\n"), ITER = 120000, CHUNK = 1 << 20;
  const NOT_LUP = "Ce fichier n’est pas une sauvegarde ListUp", BROKEN = "Sauvegarde abîmée", NO_ROOM = "Place insuffisante dans ce navigateur.";
  const err = (m, code) => Object.assign(new Error(m), { code: code || "msg" }); // message à montrer tel quel

  async function derive(pw, salt, iterations) {
    const k = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  function aad(index, last) { const b = new Uint8Array(9), v = new DataView(b.buffer); v.setUint32(4, index); b[8] = last ? 1 : 0; return b; }
  const int = n => { const b = new Uint8Array(4); new DataView(b.buffer).setInt32(0, n); return b; };

  // ---------- écrire
  /** entries : [{path, bytes: Uint8Array ou Blob}] → Blob du fichier .lup */
  async function pack(entries, pw, onProgress) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), key = await derive(pw, salt, ITER);
    const size = e => e.bytes.size ?? e.bytes.length;
    const total = entries.reduce((a, e) => a + size(e), 0) || 1; let done = 0, n = 0;
    const src = new ReadableStream({
      async pull(c) {
        if (n === entries.length) { c.enqueue(new Uint8Array(2)); c.close(); return; }
        const e = entries[n++], p = enc.encode(e.path), h = new Uint8Array(10 + p.length), v = new DataView(h.buffer);
        const b = e.bytes instanceof Blob ? new Uint8Array(await e.bytes.arrayBuffer()) : e.bytes;
        v.setUint16(0, p.length); h.set(p, 2); v.setBigUint64(2 + p.length, BigInt(b.length));
        c.enqueue(h); if (b.length) c.enqueue(b);
        done += b.length; if (onProgress) onProgress(done / total);
      },
    });
    const r = src.pipeThrough(new CompressionStream("deflate")).getReader();
    const out = [MAGIC, salt, int(ITER)], buf = new Uint8Array(CHUNK); let len = 0, index = 0;
    const emit = async last => {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: aad(index++, last) }, key, buf.subarray(0, len)));
      out.push(new Uint8Array([last ? 1 : 0]), int(ct.length), iv, ct); len = 0;
    };
    for (;;) {
      const { value, done: end } = await r.read(); if (end) break;
      for (let o = 0; o < value.length;) {
        if (len === CHUNK) await emit(false);
        const k = Math.min(CHUNK - len, value.length - o);
        buf.set(value.subarray(o, o + k), len); len += k; o += k;
      }
    }
    await emit(true);
    return new Blob(out, { type: "application/octet-stream" });
  }

  // ---------- lire
  /** Le fichier commence comme une sauvegarde ListUp. */
  async function isBackup(file) {
    const m = new Uint8Array(await file.slice(0, MAGIC.length).arrayBuffer());
    return m.length === MAGIC.length && m.every((x, i) => x === MAGIC[i]);
  }
  /** Fichier .lup → Map(chemin → Uint8Array). Erreur code « pw » si le mot de passe est faux. */
  async function unpack(file, pw) {
    if (!await isBackup(file)) throw err(NOT_LUP);
    let pos = MAGIC.length;
    const take = async n => { if (pos + n > file.size) throw err(BROKEN); const b = new Uint8Array(await file.slice(pos, pos + n).arrayBuffer()); pos += n; return b; };
    const salt = await take(16), it = new DataView((await take(4)).buffer).getInt32(0);
    if (it < 1 || it > 10000000) throw err(BROKEN);
    const key = await derive(pw, salt, it); let index = 0, ended = false;
    const next = async () => {
      const h = await take(17), n = new DataView(h.buffer).getInt32(1);
      if (h[0] > 1 || n < 16 || n > CHUNK + 16) throw err(BROKEN);
      const ct = await take(n);
      try {
        const pt = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: h.subarray(5), additionalData: aad(index, h[0] === 1) }, key, ct));
        index++; ended = h[0] === 1; return pt;
      } catch { throw index ? err(BROKEN) : err("Mot de passe incorrect", "pw"); }
    };
    let first = await next();
    const src = new ReadableStream({
      async pull(c) {
        if (first) { const f = first; first = null; if (f.length) { c.enqueue(f); if (ended) c.close(); return; } }
        if (ended) { c.close(); return; }
        const b = await next(); c.enqueue(b); if (ended) c.close();
      },
    });
    const r = src.pipeThrough(new DecompressionStream("deflate")).getReader();
    let cur = new Uint8Array(0), o = 0;
    const read = async n => {
      const out = new Uint8Array(n); let k = 0;
      while (k < n) {
        if (o === cur.length) { const x = await r.read(); if (x.done) throw err(BROKEN); cur = x.value; o = 0; continue; }
        const l = Math.min(n - k, cur.length - o); out.set(cur.subarray(o, o + l), k); k += l; o += l;
      }
      return out;
    };
    const files = new Map();
    try {
      for (;;) {
        const pl = new DataView((await read(2)).buffer).getUint16(0); if (!pl) break;
        const path = dec.decode(await read(pl)), size = Number(new DataView((await read(8)).buffer).getBigUint64(0));
        if (size > 2 ** 31) throw err(BROKEN);
        files.set(path, await read(size));
      }
      while (!(await r.read()).done); // jusqu'au bout : un fichier coupé est refusé
    } catch (e) { throw e && e.code ? e : err(BROKEN); }
    return files;
  }

  // ---------- mot de passe (chiffré dans ce navigateur par une clé qui ne peut pas en sortir ; effacé si le PC est délié)
  async function password() {
    try {
      const key = await C.fileGet("bk:key"), x = await C.fileGet("bk:pw"); if (!key || !x) return null;
      return dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: x.iv }, key, x.ct));
    } catch { return null; }
  }
  async function setPassword(pw) {
    const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    const iv = crypto.getRandomValues(new Uint8Array(12)), ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(pw));
    if (!await C.filePut("bk:key", key) || !await C.filePut("bk:pw", { iv, ct })) throw err(NO_ROOM);
  }

  // ---------- exporter
  const two = n => String(n).padStart(2, "0");
  const fileName = t => { const d = new Date(t); return `listup-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}-${two(d.getHours())}h${two(d.getMinutes())}.lup`; };
  const json = o => enc.encode(JSON.stringify(o));
  const soon = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);

  /** Tout ce que ce PC connaît, rangé comme le dossier du téléphone. → {blob, missing : photos et documents introuvables} */
  async function make(at, onProgress) {
    const pw = await password(); if (pw === null) throw err("Mot de passe incorrect", "pw");
    const S = LU.S, out = [], add = (path, bytes) => out.push({ path, bytes });
    add("sauvegarde-info.json", json({ at, version: LU.VERSION, dev: S.ident.dev }));
    for (const L of Object.values(S.lists)) add(`lists/${L.id}.json`, json({ id: L.id, key: L.key, ops: L.ops }));
    add("profile.json", json({ dev: S.ident.dev, name: S.ident.name }));
    add("cards.json", json(S.cards.list));
    if (S.cats) add("categories.json", json({ cats: S.cats, prod: S.prod || {}, closed: S.closed || [], frais: true }));
    add("seen.json", json(S.seen)); add("couleurs.json", json(S.col)); add("listes.json", json(S.lay));
    for (const c of S.cards.list) { const b = c.photo && await LU.cardPhoto(c.id).catch(() => null); if (b) add(`cards/${c.id}.jpg`, b); }
    // photos et documents : ceux déjà ici, les autres sont téléchargés (4 à la fois, 10 s au plus chacun)
    const todo = Object.values(S.lists).flatMap(L => LU.state(L).tickets.map(t => [L.id, t])); let missing = 0, seen = 0;
    const n = todo.length;
    await Promise.all([0, 1, 2, 3].map(async () => {
      for (let x; (x = todo.shift());) {
        const b = await soon(LU.ticketFile(x[0], x[1]).catch(() => null), 10000);
        if (b) add("tickets/" + x[1].id, b); else missing++;
        if (onProgress) onProgress(++seen / n / 2);
      }
    }));
    const blob = await pack(out, pw, p => onProgress && onProgress(0.5 + p / 2));
    return { blob, missing };
  }
  function exported(at, size) { LU.S.bk = { at, size }; LU.save(); }

  // ---------- importer
  /** Ouvre le fichier et compare avec ce PC, sans rien changer. */
  async function open(file, pw) {
    const files = await unpack(file, pw), S = LU.S;
    const get = (p, d) => { try { return JSON.parse(dec.decode(files.get(p))); } catch { return d; } };
    const lists = [], names = [], tickets = []; let items = 0;
    for (const p of files.keys()) {
      if (!/^lists\/[^/]+\.json$/.test(p)) continue;
      const o = get(p, null); if (!o || !o.id || !o.key || !Array.isArray(o.ops)) continue;
      const L = S.lists[o.id], have = new Set(L ? L.ops.map(x => x.id) : []);
      const ops = o.ops.filter(x => x && x.id && !have.has(x.id));
      const st = LU.state({ id: o.id, key: o.key, ops: (L ? L.ops : []).concat(ops) }), mine = new Set(L ? LU.state(L).items.map(x => x.id) : []);
      lists.push({ id: o.id, key: o.key, ops, isNew: !L });
      if (!L) names.push(st.name);
      items += st.items.filter(x => !mine.has(x.id)).length;
      for (const t of st.tickets) if (files.has("tickets/" + t.id) && !await C.fileGet(t.id)) tickets.push(t);
    }
    const known = new Set(S.cards.list.map(c => c.id)), cs = get("cards.json", []);
    const cards = (Array.isArray(cs) ? cs : []).filter(c => c && c.id && !known.has(c.id));
    return { at: get("sauvegarde-info.json", {}).at || 0, names, items, files: tickets.length, cards: cards.length,
      empty: !names.length && !items && !tickets.length && !cards.length, _: { files, get, lists, tickets, cards } };
  }

  /** Ajoute à ce PC ce qui manque ; le téléphone le reçoit à la synchro suivante. Tout ou rien si la place manque. */
  async function apply(p) {
    const { files, get, lists, tickets, cards } = p._, S = LU.S, now = Date.now(), before = JSON.stringify(S), put = [];
    const save = async (id, path, type) => { put.push(id); if (!await C.filePut(id, new Blob([files.get(path)], { type })).catch(() => false)) throw err(NO_ROOM); };
    try {
      for (const t of tickets) await save(t.id, "tickets/" + t.id, t.mime || "application/octet-stream");
      for (const c of cards) if (files.has(`cards/${c.id}.jpg`)) await save("card:" + c.id, `cards/${c.id}.jpg`, "image/jpeg");
      // pas d'attente à partir d'ici : la synchro ne peut pas s'intercaler
      for (const t of tickets) if (!t.blob && t.dev === S.ident.dev && !S.myFiles.includes(t.id)) S.myFiles.push(t.id); // pas encore en ligne : à envoyer
      for (const l of lists) {
        if (!S.lists[l.id]) {
          S.lists[l.id] = { id: l.id, key: l.key, ops: l.ops };
          delete S.gone[l.id]; S.back[l.id] = now; // une suppression plus ancienne sur le téléphone ne l'enlève plus
        } else if (l.ops.length) C.merge(S.lists[l.id], l.ops);
      }
      // cartes datées d'aujourd'hui : une suppression plus ancienne ne les enlève pas de nouveau
      for (const c of cards) if (!S.cards.list.some(x => x.id === c.id)) S.cards.list.push(Object.assign({}, c, { up: now }));
      const org = get("categories.json", null);
      if (org) {
        if (Array.isArray(org.cats) && org.cats.length) S.cats = S.cats ? S.cats.concat(org.cats.filter(c => !S.cats.includes(c))) : org.cats;
        S.prod = Object.assign({}, org.prod || {}, S.prod);
      }
      for (const [k, v] of Object.entries(get("seen.json", {}))) if (Array.isArray(v)) S.seen[k] = [...new Set((S.seen[k] || []).concat(v))];
      C.mergeCol(get("couleurs.json", {}));
      if (!C.saveChecked()) throw err(NO_ROOM);
    } catch (e) {
      Object.assign(S, JSON.parse(before)); LU.saveNow();
      for (const id of put) await C.fileDel(id).catch(() => {});
      LU.emit(); throw e;
    }
    LU.emit(); LU.listsChanged();
  }

  LU.backup = { pack, unpack, isBackup, password, setPassword, fileName, make, exported, open, apply, NOT_LUP };
})(typeof window !== "undefined" ? window : globalThis);
