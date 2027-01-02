/*
 * ListUp sur PC : le cœur (chiffrement, journal des listes, synchro par les relais Nostr).
 * Même protocole que l'appli Android (sync/RemoteSync.kt, sync/SyncHub.kt, data/ListDoc.kt).
 *
 * Le PC n'est pas un participant de plus : il est relié au téléphone (QR code) et agit sous la même
 * identité (même « dev », même prénom). Pour le transport seulement, il a son propre identifiant
 * (« zzpc… », toujours plus grand que ceux des téléphones : ce sont eux qui l'attendent, comme pour
 * synclist-bot) et parle par les relais, chiffré avec la clé de chaque liste.
 *
 * Canal personnel téléphone ↔ PC (clé du QR code) :
 *   PC → téléphone   {k:"hi", tid, ver, ua, lists:[{id,key,name}], gone:[ids], back:[ids]}   toutes les 20 s
 *   téléphone → PC   {k:"id", dev, name, lists:[…], gone:[…], org:{cats,prod}}   en réponse
 *   l'un ou l'autre  {k:"bye"}                                                    PC délié
 *   l'un ou l'autre  {k:"photo", id, i, c, d}                                     photo d'une carte (base64, en morceaux)
 * Depuis la 2.6.0, « lay » (écran Listes : ordre, groupes, date « at ») et « cards » ({list, del} : cartes de fidélité)
 * vont dans les deux sens, avec « need » (photos de cartes manquantes) : la modification la plus récente gagne.
 */
(function (G) {
  "use strict";
  const VERSION = "3.1.0";
  const RELAYS = ["wss://relay.primal.net", "wss://relay.damus.io", "wss://offchain.pub", "wss://relay.snort.social", "wss://relay.nostr.net"];
  const KIND = 25050;
  const PIECE = 16000, CHUNK_OPS = 50;
  const BLOSSOM = ["https://blossom.ditto.pub", "https://nostr.download", "https://blossom.data.haus", "https://blossom.sector01.com", "https://files.sovbit.host"];
  const STORE = "listup-pc-v1";

  // ------------------------------------------------------------ outils
  const enc = new TextEncoder(), dec = new TextDecoder();
  const utf8 = s => enc.encode(s);
  const hex = b => Array.from(b, x => x.toString(16).padStart(2, "0")).join("");
  const unhex = s => new Uint8Array(s.match(/../g).map(h => parseInt(h, 16)));
  const ALNUM = "abcdefghijklmnopqrstuvwxyz0123456789";
  function rand(n, chars = ALNUM) {
    const b = crypto.getRandomValues(new Uint8Array(n));
    return Array.from(b, x => chars[x % chars.length]).join("");
  }
  const newId = n => rand(n, "0123456789abcdef");
  const concat = (...arrs) => { const out = new Uint8Array(arrs.reduce((a, x) => a + x.length, 0)); let o = 0; for (const a of arrs) { out.set(a, o); o += a.length; } return out; };
  function b64url(bytes) { let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function unb64url(s) { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; const bin = atob(s); const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; }

  // ------------------------------------------------------------ SHA-256 (synchrone, pour la signature)
  const K256 = new Uint32Array([0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
  function sha256(...parts) {
    const msg = concat(...parts.map(p => typeof p === "string" ? utf8(p) : p));
    const l = msg.length, nb = ((l + 9 + 63) >> 6) << 6;
    const m = new Uint8Array(nb); m.set(msg); m[l] = 0x80;
    const dv = new DataView(m.buffer); dv.setUint32(nb - 4, (l * 8) >>> 0); dv.setUint32(nb - 8, Math.floor(l / 0x20000000));
    const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
    const W = new Uint32Array(64);
    for (let o = 0; o < nb; o += 64) {
      for (let i = 0; i < 16; i++) W[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const a = W[i - 15], b = W[i - 2];
        const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
        const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const t1 = (h + S1 + ((e & f) ^ (~e & g)) + K256[i] + W[i]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const t2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
    }
    const out = new Uint8Array(32); const ov = new DataView(out.buffer);
    for (let i = 0; i < 8; i++) ov.setUint32(i * 4, H[i]);
    return out;
  }

  // ------------------------------------------------------------ Schnorr BIP-340 (comme Nostr.kt)
  const P = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFFFFFC2Fn;
  const N = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141n;
  const GP = [0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798n, 0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8n];
  const mod = (a, m = P) => ((a % m) + m) % m;
  function inv(a, m = P) { let [x, y, r0, r1] = [1n, 0n, mod(a, m), m]; while (r1) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [x, y] = [y, x - q * y]; } return mod(x, m); }
  function padd(a, b) {
    if (!a) return b; if (!b) return a;
    if (a[0] === b[0] && a[1] !== b[1]) return null;
    const l = a[0] === b[0] ? mod(3n * a[0] * a[0] * inv(2n * a[1])) : mod((b[1] - a[1]) * inv(b[0] - a[0]));
    const x = mod(l * l - a[0] - b[0]);
    return [x, mod(l * (a[0] - x) - a[1])];
  }
  function pmul(p, k) { let r = null, q = p; while (k > 0n) { if (k & 1n) r = padd(r, q); q = padd(q, q); k >>= 1n; } return r; }
  const big = b => BigInt("0x" + (hex(b) || "0"));
  const b32 = x => unhex(x.toString(16).padStart(64, "0"));
  const tagged = (tag, ...parts) => { const t = sha256(tag); return sha256(t, t, ...parts); };
  const pubKey = privHex => hex(b32(pmul(GP, BigInt("0x" + privHex))[0]));
  function sign(privHex, msg, aux = crypto.getRandomValues(new Uint8Array(32))) {
    let d = BigInt("0x" + privHex); const pp = pmul(GP, d); if (pp[1] & 1n) d = N - d;
    const ta = tagged("BIP0340/aux", aux), db = b32(d);
    const t = db.map((v, i) => v ^ ta[i]);
    const k0 = mod(big(tagged("BIP0340/nonce", t, b32(pp[0]), msg)), N);
    const R = pmul(GP, k0); const k = R[1] & 1n ? N - k0 : k0;
    const e = mod(big(tagged("BIP0340/challenge", b32(R[0]), b32(pp[0]), msg)), N);
    return hex(concat(b32(R[0]), b32(mod(k + e * d, N))));
  }
  function newPriv() { for (;;) { const b = crypto.getRandomValues(new Uint8Array(32)); const d = big(b); if (d > 0n && d < N) return hex(b); } }

  // ------------------------------------------------------------ chiffrement (clé de liste)
  const keyCache = new Map();
  function aesKey(prefix, k) {
    const ck = prefix + k;
    if (!keyCache.has(ck)) keyCache.set(ck, crypto.subtle.importKey("raw", sha256(prefix + k), "AES-GCM", false, ["encrypt", "decrypt"]));
    return keyCache.get(ck);
  }
  async function encryptStr(key, plain) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aesKey("lcp-key:", key), utf8(plain)));
    return b64url(concat(iv, ct));
  }
  async function decryptStr(key, e) {
    try {
      const all = unb64url(e);
      const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: all.subarray(0, 12) }, await aesKey("lcp-key:", key), all.subarray(12));
      return dec.decode(pt);
    } catch { return null; }
  }
  async function encryptFile(key, bytes) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    return concat(iv, new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aesKey("lcp-file:", key), bytes)));
  }
  async function decryptFile(key, all) {
    try { return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: all.subarray(0, 12) }, await aesKey("lcp-file:", key), all.subarray(12))); } catch { return null; }
  }
  const topic = (id, key) => hex(sha256(`lcp-topic:${id}:${key}`)).slice(0, 32);

  // ------------------------------------------------------------ état local (navigateur)
  function fresh() {
    return {
      tid: "zzpc" + rand(8), priv: newPriv(), pid: rand(12), pkey: rand(24), ident: null, linkedAt: 0,
      lists: {}, gone: {}, seen: {}, cats: null, prod: {}, closed: [], order: {}, todoFirst: false, names: {}, myFiles: [],
      lay: { order: [], groups: [], groupOf: {}, closed: [], first: "shop", at: 0 }, cards: { list: [], del: {} }, ok: [], connlog: [], handled: [],
    };
  }
  let S;
  try { S = JSON.parse(localStorage.getItem(STORE) || "null"); } catch { S = null; }
  if (!S || !S.tid) S = fresh();
  // champs ajoutés en 2.6.0
  S.lay = S.lay || { order: [], groups: [], groupOf: {}, closed: [], first: S.first || (S.todoFirst ? "action" : "shop"), at: 0 };
  S.cards = S.cards || { list: [], del: {} }; S.ok = S.ok || []; S.connlog = S.connlog || []; S.handled = S.handled || []; delete S.notesRead;
  // 2.6.8 : couleurs choisies, propres au téléphone et à ses PC ({clé: {c, at}}, c = 0 : aucune)
  S.col = S.col || {};
  // 2.9.11 : listes revenues par une sauvegarde importée (id → date), que le téléphone croit encore supprimées
  S.back = S.back || {};
  let saveTimer = 0;
  function save() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 300); }
  function saveNow() { clearTimeout(saveTimer); try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { console.warn("stockage", e); } }
  /** Enregistre et vérifie que tout tient (le navigateur limite la place). */
  function saveChecked() { clearTimeout(saveTimer); try { localStorage.setItem(STORE, JSON.stringify(S)); return true; } catch { return false; } }
  G.addEventListener && G.addEventListener("pagehide", saveNow);

  // ------------------------------------------------------------ fichiers (IndexedDB)
  let dbp = null;
  function db() {
    if (!dbp) dbp = new Promise((ok, ko) => { const r = indexedDB.open("listup-pc", 1); r.onupgradeneeded = () => r.result.createObjectStore("files"); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
    return dbp;
  }
  async function fileGet(id) { const d = await db(); return new Promise(ok => { const r = d.transaction("files").objectStore("files").get(id); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); }); }
  async function fileDel(id) { const d = await db(); return new Promise(ok => { const t = d.transaction("files", "readwrite"); t.objectStore("files").delete(id); t.oncomplete = () => ok(true); t.onerror = () => ok(false); }); }
  async function filePut(id, blob) { const d = await db(); return new Promise(ok => { const t = d.transaction("files", "readwrite"); t.objectStore("files").put(blob, id); t.oncomplete = () => ok(true); t.onerror = () => ok(false); }); }
  async function fileClear() { const d = await db(); return new Promise(ok => { const t = d.transaction("files", "readwrite"); t.objectStore("files").clear(); t.oncomplete = () => ok(true); t.onerror = () => ok(false); }); }

  // ------------------------------------------------------------ journal d'une liste (comme ListDoc.kt)
  function opsSorted(ops) {
    return [...ops].sort((a, b) => (a.c || 0) - (b.c || 0) || (String(a.dev || "") < String(b.dev || "") ? -1 : String(a.dev || "") > String(b.dev || "") ? 1 : 0) || (String(a.id) < String(b.id) ? -1 : String(a.id) > String(b.id) ? 1 : 0));
  }
  function readQty(op, q, u) {
    const code = op.unit ?? u; const n = op.qty != null ? Number(op.qty) : q;
    if (code === "g" || code === "ml") return [n / 1000, code === "g" ? "kg" : "l"];
    return [n, ["piece", "kg", "l"].includes(code) ? code : "piece"];
  }
  /** 3.1.0 : pièces dans un paquet (« 3 paquets de 5 » : qty 3, pack 5) ; ne change jamais le prix, qui est celui du paquet. */
  const readPack = (op, p) => Math.max(1, Math.round(Number(op.pk ?? p)) || 1);
  /** 3.1.0, comme withUnit de ListDoc.kt : ancien prix sans unité : total d'un article pesé ramené au kilo, prix du paquet, ou inconnu. */
  function withUnit(p, x, matches) {
    if (p.unit) return p;
    const c = /^c:([^:]*):(.*)$/.exec(p.key), from = c ? c[1] : p.item, m = matches[c ? c[2] : p.key];
    const r = m && (m.rows || []).find(r => r.it === from && r.v), ln = r && r.ln;
    if (ln && ln.w > 0) return Object.assign({}, p, { cents: Math.round(p.cents / ln.w), unit: ln.u === "l" ? "l" : "kg" });
    return !x || x.unit === "piece" ? Object.assign({}, p, { unit: "piece" }) : p;
  }
  const stCache = new Map();
  /** Dans une ancienne To do list, « personne » s'écrit ainsi : un responsable vide y veut dire « celui qui a créé la tâche ». */
  const NOBODY = "-";
  const toOp = (listId, to) => !(to || "").trim() && S.lists[listId] && state(S.lists[listId]).oldTodo ? NOBODY : to;
  function state(L) {
    const c = stCache.get(L.id);
    if (c && c.n === L.ops.length && c.L === L) return c.st;
    let name = "Liste", kind = "shop", creator = "", store = "", text = "", createdAt = 0, createdBy = "", pro = false;
    const edits = {}; // note : dernier changement du titre ou du texte, par appareil (gras « pas encore lue »)
    const products = {};
    const goneAt = new Map(), prices = new Map(); // 2.8.1 : corbeille et derniers prix
    const items = new Map(), deleted = new Set(), removed = new Map(), members = new Map(), questions = new Map(), tickets = new Map(), goneT = new Set(), vers = {}, matches = {}, mayReturn = new Set();
    for (const op of opsSorted(L.ops)) {
      if (op.ver) vers[op.dev] = op.ver;
      const i = op.i, who = op.who || "", at = op.at || 0;
      switch (op.t) {
        case "name": name = op.name ?? name; if (!creator) { creator = op.dev || ""; createdAt = at; createdBy = who; } edits[op.dev] = Math.max(edits[op.dev] || 0, op.c || 0); break;
        case "text": text = op.text ?? ""; edits[op.dev] = Math.max(edits[op.dev] || 0, op.c || 0); break;
        case "kind": kind = op.kind ?? kind; break;
        case "pro": if (op.dev === creator) pro = !!op.v; break; // ListUp Pro : statut du créateur de la liste
        case "store": store = String(op.store || "").trim(); break;
        case "product": if (i) { const [q, u] = readQty(op, 1, "piece"); products[i] = { code: i, name: op.name || "", brand: op.brand || "", qty: q, unit: u, source: op.source || "", pack: readPack(op, 1) }; } break;
        case "add": if (!items.has(i) && !deleted.has(i)) {
          const [q, u] = readQty(op, 1, "piece");
          items.set(i, { id: i, name: op.name || "", brand: op.brand || "", qty: q, unit: u, status: ["todo", "cart", "later"].includes(op.s) ? op.s : "todo", statusBy: who, statusAt: at, order: op.c || 0, addedBy: who, addedDev: op.dev || "", ray: op.ray || "", to: op.to || "", prio: op.prio ?? 2, due: op.due || 0, req: op.req || "", addedAt: op.born > 0 ? op.born : at, asked: op.asked || 0, code: op.code || "", pack: readPack(op, 1) });
        } break;
        case "edit": { const x = items.get(i); if (x) { const [q, u] = op.unit != null ? readQty(op, x.qty, x.unit) : [op.qty != null ? Number(op.qty) : x.qty, x.unit]; Object.assign(x, { name: op.name ?? x.name, brand: op.brand ?? x.brand, qty: q, unit: u, to: op.to ?? x.to, prio: op.prio ?? x.prio, due: op.due ?? x.due, req: op.req ?? x.req, asked: op.asked ?? x.asked, code: op.code ?? x.code, pack: readPack(op, x.pack) }); } break; }
        case "del": if (items.has(i)) { removed.set(i, items.get(i)); goneAt.set(i, [at, who]); } items.delete(i); deleted.add(i); break;
        case "price": { const key = i + "|" + (op.k || ""); const p = op.p ?? -1; if (p < 0) prices.delete(key); else prices.set(key, { item: i, key: op.k || "", cents: p, day: op.d || 0, store: op.s || "", at, unit: op.u || "" }); break; }
        case "restore": { const x = removed.get(i); if (x && !items.has(i)) { items.set(i, Object.assign({}, x, { status: op.s || x.status, statusBy: who, statusAt: at })); deleted.delete(i); } break; }
        case "status": { const x = items.get(i); if (x) Object.assign(x, { status: ["todo", "cart", "later"].includes(op.s) ? op.s : "todo", statusBy: who, statusAt: at }); break; }
        case "member": members.set(op.target, { dev: op.target, name: op.name || "", active: op.state !== "removed" }); mayReturn.delete(op.target); break;
        case "invite": for (const m of members.values()) if (!m.active) mayReturn.add(m.dev); break; // 3.1.0 : nouveau lien : un participant retiré peut revenir
        case "ask": if (!questions.has(i)) questions.set(i, { id: i, who, at, text: op.text || "", item: op.item || null, answers: [] }); break;
        case "answer": { const q = questions.get(i); if (q) q.answers.push({ who, at, text: op.text || "" }); break; }
        case "unticket": tickets.delete(i); goneT.add(i); break;
        case "match": if (i && op.m) matches[i] = op.m; break; // correspondances ma liste ↔ ticket (2.7.8)
        case "ticket": if (!tickets.has(i) && !goneT.has(i)) tickets.set(i, { id: i, who, at, src: op.src || "", mime: op.mime || "", file: op.file || "", item: op.item || "", dev: op.dev || "", blob: "", srv: [] }); break;
        case "blob": { const t = tickets.get(i); if (t) { t.blob = op.x || ""; t.srv = op.srv || []; } break; }
      }
    }
    // 2.9.35 (Pascal) : une ancienne To do list est lue comme une Action liste, sans rien réécrire (comme ListDoc.kt)
    const oldTodo = kind === "todo";
    if (oldTodo) {
      kind = "action";
      const named = x => { const to = (x.to || "").trim(), m = members.get(to); x.to = to === NOBODY ? "" : !to || to === creator ? (members.get(x.addedDev) || {}).name || x.addedBy : m ? m.name : to; };
      new Set([...items.values(), ...removed.values()]).forEach(named);
    }
    // une pièce jointe d'une Action liste est toujours liée à une tâche ; les anciennes qui ne l'étaient pas sont perdues
    if (kind === "action") for (const t of [...tickets.values()]) if (!t.item) tickets.delete(t.id);
    const st = {
      id: L.id, name, kind, oldTodo, creator, store, products, isTodo: kind === "action",
      kindKey: kind === "action" || kind === "note" ? kind : "shop",
      isNote: kind === "note", text, createdAt, createdBy, edits,
      items: [...items.values()].sort((a, b) => a.order - b.order),
      members: [...members.values()].map(m => Object.assign(m, { ver: vers[m.dev] || "" })),
      questions: [...questions.values()], tickets: [...tickets.values()], matches,
      gone: [...removed.entries()].filter(([k]) => !items.has(k)).map(([k, x]) => ({ item: x, at: (goneAt.get(k) || [0])[0], who: (goneAt.get(k) || [0, ""])[1] })),
      prices: [...prices.values()].map(p => withUnit(p, items.get(p.item) || removed.get(p.item), matches)), pro, mayReturn,
    };
    stCache.set(L.id, { n: L.ops.length, L, st });
    return st;
  }

  // ------------------------------------------------------------ événements vers l'interface
  const listeners = [];
  const on = f => listeners.push(f);
  let emitT = 0;
  function emit() { if (emitT) return; emitT = setTimeout(() => { emitT = 0; listeners.forEach(f => { try { f(); } catch (e) { console.error(e); } }); }, 60); }

  // ------------------------------------------------------------ opérations locales (comme Repo.kt)
  const arrivals = {}; // itemId -> ms (produits ajoutés par d'autres)
  function op(listId, t, item, fill) {
    const L = S.lists[listId]; if (!L || !S.ident) return null;
    const c = L.ops.reduce((m, o) => Math.max(m, o.c || 0), 0) + 1;
    const o = Object.assign({ id: newId(16), c, dev: S.ident.dev, who: S.ident.name, at: Date.now(), t }, item ? { i: item } : {}, fill || {});
    L.ops.push(o); save(); emit();
    broadcast(L, [o]);
    return o;
  }
  function createList(name, kind, from, onlyLater, store) {
    const id = newId(12);
    S.lists[id] = { id, key: newId(24), ops: [] };
    delete S.gone[id];
    op(id, "name", null, { name }); op(id, "kind", null, { kind }); op(id, "member", null, { target: S.ident.dev, name: S.ident.name, state: "active" });
    // comme Repo.createList : magasin, et « Repartir d'une liste » (tout, ou seulement les reportés)
    const src = from && S.lists[from] ? state(S.lists[from]) : null;
    const st = String(store || "").trim() || (src ? src.store : "");
    if (kind === "shop" && st) op(id, "store", null, { store: st });
    if (S.ident.pro) op(id, "pro", null, { v: true });
    if (src) for (const x of src.items.filter(x => !onlyLater || x.status === "later"))
      addItem(id, { name: x.name, qty: x.qty, unit: x.unit, brand: x.brand, code: x.code, ray: x.ray, pack: x.pack, born: x.addedAt, todo: kind !== "shop" ? { to: x.to, prio: x.prio, due: x.due, req: x.req || null, asked: x.asked || null } : null });
    listsChanged(); return id;
  }
  /** Note (2.6.4) : une liste de type « note » (titre = nom) et son texte. */
  function createNote(title, text) { const id = createList(title, "note"); if (text) setNoteText(id, text); return id; }
  function setNoteText(listId, text) { const L = S.lists[listId]; if (!L || state(L).text === text) return; op(listId, "text", null, { text }); }
  function setStore(listId, store) { const L = S.lists[listId]; if (!L || state(L).store === String(store).trim()) return; op(listId, "store", null, { store: String(store).trim() }); }
  /** Diffuser mon organisation (comme Repo.broadcastLayout) : catégories, catégorie de chaque produit, ordre. */
  function broadcastLayout(listId, cats, prod, order, col, colk) {
    const o = op(listId, "layout", null, col ? { cats, prod, order, col, colk } : { cats, prod, order });
    if (o) { S.handled.push(o.id); save(); }
  }
  function deleteLocal(listId) {
    delete S.lists[listId]; S.gone[listId] = Date.now(); delete S.order[listId];
    delete S.back[listId];
    save(); emit(); listsChanged();
  }
  function deleteList(listId) {
    const L = S.lists[listId]; if (!L) return;
    const st = state(L);
    if (st.members.filter(m => m.active).length > 1 && st.members.some(m => m.dev === S.ident.dev && m.active)) removeMember(listId, S.ident.dev, S.ident.name);
    else deleteLocal(listId);
  }
  function removeMember(listId, dev, name) {
    const L = S.lists[listId]; if (!L) return;
    if (dev === S.ident.dev && state(L).members.filter(m => m.active).length <= 1) return;
    op(listId, "member", null, { target: dev, name, state: "removed" });
    if (dev === S.ident.dev) setTimeout(() => deleteLocal(listId), 3000); // laisser partir l'op
  }
  function addItem(listId, f) {
    const id = newId(12);
    const fill = { name: f.name, qty: f.qty, unit: f.unit, brand: f.brand || "", s: "todo" };
    if (f.pack > 1) fill.pk = f.pack;
    if (f.code) fill.code = f.code;
    if (f.ray) fill.ray = f.ray;
    if (f.born > 0) fill.born = f.born; // date de création d'origine (copie d'une autre liste)
    if (f.todo) Object.assign(fill, { to: toOp(listId, f.todo.to), prio: f.todo.prio, due: f.todo.due });
    if (f.todo && f.todo.req != null) fill.req = f.todo.req;
    if (f.todo && f.todo.asked != null) fill.asked = f.todo.asked;
    op(listId, "add", id, fill); arrivals[id] = 0; return id;
  }
  function editItem(listId, itemId, f) {
    const fill = { name: f.name, qty: f.qty, unit: f.unit, brand: f.brand || "" };
    if (f.pack != null) fill.pk = Math.max(1, f.pack);
    if (f.code) fill.code = f.code;
    if (f.todo) Object.assign(fill, { to: toOp(listId, f.todo.to), prio: f.todo.prio, due: f.todo.due });
    if (f.todo && f.todo.req != null) fill.req = f.todo.req;
    if (f.todo && f.todo.asked != null) fill.asked = f.todo.asked;
    op(listId, "edit", itemId, fill);
  }
  const setStatus = (listId, itemId, s) => op(listId, "status", itemId, { s });
  const deleteItem = (listId, itemId) => op(listId, "del", itemId);
  const rename = (listId, name) => op(listId, "name", null, { name });
  const ask = (listId, text, item) => op(listId, "ask", newId(12), item ? { text, item } : { text });
  const answer = (listId, qid, text) => op(listId, "answer", qid, { text });
  const rememberProduct = (listId, p) => op(listId, "product", p.code, Object.assign({ name: p.name, brand: p.brand, qty: p.qty, unit: p.unit, source: p.source || "saisie" }, p.pack > 1 ? { pk: p.pack } : {}));
  const restore = (listId, itemId, s) => op(listId, "restore", itemId, { s });
  const setMatch = (listId, ticketId, m) => op(listId, "match", ticketId, { m });
  /** 2.8.1 : prix d'un produit lu sur un ticket (« Derniers prix ») ; p = -1 : retiré. */
  const setPrice = (listId, itemId, ticket, cents, day, store, unit) => op(listId, "price", itemId, cents < 0 ? { k: ticket, p: -1 } : { k: ticket, p: cents, d: day, s: String(store || "").trim(), ...(unit ? { u: unit } : {}) });

  // ------------------------------------------------------------ conflits (comme ListDoc.mergeFull)
  const conflicts = []; // {listId, itemId, itemName, text, restore}
  const isItemChange = o => o.t === "status" || o.t === "edit" || o.t === "del";
  const verb = o => o.t === "status" ? (o.s === "cart" ? "l’a coché" : o.s === "later" ? "l’a reporté" : "l’a remis à prendre") : o.t === "edit" ? "l’a modifié" : "l’a supprimé";
  function findConflicts(L, incoming, newOps) {
    if (!S.ident) return [];
    const theirIds = new Set(incoming.map(o => o.id));
    const mineUnknown = L.ops.filter(o => !theirIds.has(o.id) && o.dev === S.ident.dev && isItemChange(o) && !newOps.includes(o));
    const theirsNew = newOps.filter(isItemChange);
    const out = [], st = state(L);
    for (const itemId of new Set(mineUnknown.map(o => o.i))) {
      const theirs = theirsNew.filter(o => o.i === itemId); if (!theirs.length) continue;
      const mine = mineUnknown.filter(o => o.i === itemId);
      const a = mine.reduce((m, o) => (o.c || 0) > (m.c || 0) ? o : m), b = theirs.reduce((m, o) => (o.c || 0) > (m.c || 0) ? o : m);
      if (a.t === b.t && (a.t === "del" || (a.t === "status" && a.s === b.s))) continue;
      const delVsCart = (a.t === "del" && b.t === "status" && b.s === "cart") || (b.t === "del" && a.t === "status" && a.s === "cart");
      if (!delVsCart && (a.t === "del" || b.t === "del")) continue;
      const x = st.items.find(i => i.id === itemId), add = L.ops.find(o => o.t === "add" && o.i === itemId);
      out.push({ listId: L.id, itemId, itemName: x ? x.name : add ? add.name : "Produit", text: `${a.who} ${verb(a)}, ${b.who} ${verb(b)} pendant la coupure.`, restore: delVsCart });
    }
    return out;
  }
  function dismissConflict(itemId) { const i = conflicts.findIndex(c => c.itemId === itemId); if (i >= 0) { conflicts.splice(i, 1); emit(); } }
  function keepAlert(ids) { ids.forEach(dismissConflict); S.ok = [...new Set(S.ok.concat(ids))]; save(); emit(); }
  async function addTicket(listId, file, item) {
    const id = newId(12);
    await filePut(id, file);
    S.myFiles.push(id); save();
    op(listId, "ticket", id, Object.assign({ src: "file", mime: file.type || "application/octet-stream", file: file.name || "document" }, item ? { item } : {}));
    blossomRound();
    return id;
  }
  /** 2.7.5 : supprime une photo ou un document de la liste, chez tous les participants (comme Repo.deleteTicket). */
  async function deleteTicket(listId, id) {
    op(listId, "unticket", id);
    S.myFiles = (S.myFiles || []).filter(x => x !== id); save();
    await fileDel(id);
  }
  /** Comme Repo.shareColors (2.7.3) : les couleurs du moment de la liste partent avec l'invitation (op « colors »). */
  function shareColors(listId, L, st, catOf) {
    const cats = st.isTodo || !catOf ? [] : [...new Set(st.items.map(x => catOf(x)))];
    const col = {};
    [colKey.list(listId), ...st.items.map(x => colKey.item(listId, x.id)), ...cats.map(c => colKey.cat(c))].forEach(k => { const c = colOf(k); if (c) col[k] = c; });
    const last = L.ops.filter(o => o.t === "colors" && o.dev === S.ident.dev).pop();
    if (last ? JSON.stringify(last.col || {}) === JSON.stringify(col) : !Object.keys(col).length) return;
    op(listId, "colors", null, { col });
  }
  function inviteText(listId, catOf) {
    const L = S.lists[listId]; if (!L) return "";
    const st = state(L);
    shareColors(listId, L, st, catOf);
    // 3.1.0 : un nouveau lien permet à quelqu'un qui avait été retiré de revenir
    if (st.members.some(m => removedFrom(L, m.dev))) op(listId, "invite");
    const link = "https://bluewhiteflag.github.io/rejoindre#" + [L.id, L.key, encodeURIComponent(st.name)].join(".");
    // lien de la liste seulement (la page du lien propose l'appli à qui ne l'a pas)
    if (document.documentElement.lang === "en") return "📋 “" + st.name + "” list on ListUp\n" + S.ident.name + " invited you:\n" + link;
    return "📋 Liste « " + st.name + " » sur ListUp\n" + S.ident.name + " vous invite :\n" + link;
  }

  // messages lus (comme Repo.unread / markSeen)
  const answerKey = (qid, a) => qid + "/" + a.who + "/" + a.at;
  function messageKeys(st) {
    const me = S.ident ? S.ident.name : "";
    return st.questions.flatMap(q => [[q.id, q.item, q.who === me]].concat(q.answers.map(a => [answerKey(q.id, a), q.item, a.who === me])));
  }
  function unread(st) { const s = new Set(S.seen[st.id] || []); return messageKeys(st).filter(k => !k[2] && !s.has(k[0])).map(k => [k[0], k[1]]); }
  function markSeen(st) { const keys = messageKeys(st).map(k => k[0]); const old = S.seen[st.id] || []; if (old.length === keys.length && keys.every(k => old.includes(k))) return; S.seen[st.id] = keys; save(); emit(); }

  // ------------------------------------------------------------ synchro par les relais Nostr
  const PUB = pubKey(S.priv);
  const sockets = new Map(), seenEv = new Set(), peers = new Map(), pendingOps = new Map();
  const outbox = [];
  const selfChan = () => ({ id: "self:" + S.pid, key: S.pkey });
  function topics() {
    const m = {};
    for (const L of Object.values(S.lists)) m[topic(L.id, L.key)] = L;
    const sc = selfChan(); m[topic(sc.id, sc.key)] = sc;
    return m;
  }
  async function publish(L, payload) {
    const tp = topic(L.id, L.key), content = await encryptStr(L.key, JSON.stringify(payload)), created = Math.floor(Date.now() / 1000);
    const ser = `[0,"${PUB}",${created},${KIND},[["t","${tp}"]],"${content}"]`;
    const id = sha256(ser);
    const msg = JSON.stringify(["EVENT", { id: hex(id), pubkey: PUB, created_at: created, kind: KIND, tags: [["t", tp]], content, sig: sign(S.priv, id) }]);
    for (const ws of sockets.values()) if (ws.readyState === 1) ws.send(msg);
  }
  const queue = (L, p) => outbox.push([L, p]);
  let pumping = false;
  setInterval(async () => { if (pumping) return; const x = outbox.shift(); if (!x) return; pumping = true; try { await publish(x[0], x[1]); } catch (e) { console.warn(e); } pumping = false; }, 200);

  const me = () => ({ dev: S.tid, name: S.ident ? S.ident.name : "", of: S.ident ? S.ident.dev : "", ver: VERSION });
  function peer(dev, name, L, of, ver) {
    let p = peers.get(dev);
    if (!p) { p = { dev, name, L, of: of || "", ver: ver || "", out: 0, in: 0, ready: new Map(), parts: new Map(), common: new Set(), last: Date.now() }; peers.set(dev, p); send(p, hello(false)); emit(); }
    if (of) p.of = of; if (ver) p.ver = ver; if (name) p.name = name;
    logPeers();
    return p;
  }
  function send(p, obj) {
    const text = JSON.stringify(obj), seq = p.out++, n = newId(8), pieces = text.match(new RegExp(`[\\s\\S]{1,${PIECE}}`, "g")) || [""];
    pieces.forEach((d, i) => queue(p.L, Object.assign(me(), { k: "m", to: p.dev, s: seq, n, i, c: pieces.length, d })));
  }
  const hello = reply => ({ t: "hello", reply, lists: Object.keys(S.lists) });
  function sendFull(p, L) {
    const ops = L.ops, parts = []; for (let i = 0; i < ops.length; i += CHUNK_OPS) parts.push(ops.slice(i, i + CHUNK_OPS));
    if (!parts.length) parts.push([]);
    parts.forEach((part, i) => send(p, { t: "ops", l: L.id, part: i, of: parts.length, ops: part }));
  }
  function broadcast(L, ops) { for (const p of peers.values()) if (p.common.has(L.id) && (!removedFrom(L, p.dev) || ops.some(o => o.t === "member" && o.state === "removed" && o.target === p.dev))) ops.forEach(o => send(p, { t: "op", l: L.id, op: o })); }
  /** Retiré de la liste, sans nouvelle invitation depuis (3.1.0) : plus aucun échange avec lui. */
  const removedFrom = (L, dev) => { const st = state(L); return !st.mayReturn.has(dev) && st.members.some(x => x.dev === dev && !x.active); };
  const isJoin = (o, dev) => o.t === "member" && o.dev === dev && o.target === dev && o.state === "active";
  /** 3.1.0, comme Repo.welcomeBack : une personne retirée revient par un nouveau lien : son arrivée est confirmée ici. */
  function welcomeBack(L, dev, ops) {
    const st = state(L); if (!st.mayReturn.has(dev) || !st.members.some(x => x.dev === dev && !x.active)) return;
    const j = ops.filter(o => o && isJoin(o, dev) && !L.ops.some(x => x.id === o.id)).pop();
    if (j) op(L.id, "member", null, { target: dev, name: j.name || "", state: "active" });
  }
  function merge(L, ops, full) {
    const ids = new Set(L.ops.map(o => o.id)); let n = 0, out = false; const added = [];
    for (const o of ops) if (o && o.id && !ids.has(o.id)) {
      L.ops.push(o); ids.add(o.id); n++; added.push(o);
      if (o.t === "add" && S.ident && o.dev !== S.ident.dev) arrivals[o.i] = Date.now();
      if (o.t === "member" && S.ident && o.target === S.ident.dev && o.state === "removed") out = true;
    }
    if (out) { // 3.1.0 : un ancien retrait, avant un retour par un lien, n'efface plus la liste (le téléphone confirme le retour)
      const dev = S.ident.dev, theirs = new Set(ops.map(o => o && o.id));
      if (state(L).members.some(x => x.dev === dev && !x.active) && !(full && L.ops.some(o => isJoin(o, dev) && !theirs.has(o.id)))) setTimeout(() => S.lists[L.id] && deleteLocal(L.id), 0);
    }
    if (n && full) {
      const cs = findConflicts(L, ops, added);
      if (cs.length) {
        for (const c of cs) { dismissConflict(c.itemId); conflicts.push(c); }
        cs.filter(c => c.restore).forEach(c => restore(L.id, c.itemId, "cart"));
      }
    }
    if (n) { save(); emit(); if (L.ops.some(o => o.t === "ticket")) setTimeout(blossomRound, 1000); }
    return n;
  }
  function onMessage(p, text) {
    let m; try { m = JSON.parse(text); } catch { return; }
    const L = S.lists[m.l];
    switch (m.t) {
      case "hello": {
        const common = (m.lists || []).filter(id => S.lists[id] && !removedFrom(S.lists[id], p.dev));
        p.common = new Set(common);
        if (!m.reply) send(p, hello(true));
        common.forEach(id => sendFull(p, S.lists[id]));
        break;
      }
      case "ops": {
        if (!L || removedFrom(L, p.dev)) return;
        const key = p.dev + "|" + m.l; const buf = pendingOps.get(key) || { of: m.of, parts: new Map() };
        if (buf.of !== m.of) { buf.of = m.of; buf.parts.clear(); }
        buf.parts.set(m.part, m.ops || []); pendingOps.set(key, buf);
        if (buf.parts.size === buf.of) { pendingOps.delete(key); const all = [...buf.parts.values()].flat(); welcomeBack(L, p.dev, all); merge(L, all, true); p.common.add(L.id); }
        break;
      }
      case "op": if (L && m.op && !removedFrom(L, p.dev)) { welcomeBack(L, p.dev, [m.op]); merge(L, [m.op]); } break;
    }
  }
  function deliver(p) { while (p.ready.has(p.in)) { const t = p.ready.get(p.in); p.ready.delete(p.in); p.in++; onMessage(p, t); } p.gap = p.ready.size ? (p.gap || Date.now()) : 0; }
  function onRelayed(p, m) {
    const c = m.c, i = m.i; if (!(c >= 1 && c <= 200 && i >= 0 && i < c)) return;
    const buf = p.parts.get(m.n) || new Array(c).fill(null); buf[i] = m.d; p.parts.set(m.n, buf);
    if (buf.some(x => x === null)) return;
    p.parts.delete(m.n);
    if (m.s === 0 && p.in > 0) { p.in = 0; p.ready.clear(); }
    if (m.s < p.in) return;
    p.ready.set(m.s, buf.join(""));
    deliver(p);
  }
  async function onEvent(ev) {
    if (!ev || seenEv.has(ev.id)) return; seenEv.add(ev.id);
    if (seenEv.size > 2000) seenEv.delete(seenEv.values().next().value);
    if (ev.pubkey === PUB) return;
    const tp = (ev.tags || []).find(t => t[0] === "t")?.[1]; const L = topics()[tp]; if (!L) return;
    const plain = await decryptStr(L.key, ev.content); if (!plain) return;
    let m; try { m = JSON.parse(plain); } catch { return; }
    if (L.id.startsWith("self:")) return onSelf(m);
    if (!m.dev || m.dev === S.tid || !S.ident) return;
    if (removedFrom(L, m.dev)) return;
    const p0 = peers.get(m.dev); if (p0) p0.last = Date.now();
    if (m.k === "p") { const known = peers.has(m.dev); peer(m.dev, m.name, L, m.of, m.ver).last = Date.now(); if (!known) emit(); }
    else if (m.k === "m" && m.to === S.tid) { const q = peer(m.dev, m.name, L, m.of, m.ver); q.last = Date.now(); onRelayed(q, m); }
  }
  function subscribe(ws) {
    const t = Object.keys(topics());
    ws.send(JSON.stringify(["REQ", "lcp", { kinds: [KIND], "#t": t, since: Math.floor(Date.now() / 1000) - 60 }]));
  }
  function announce() {
    if (!S.ident) return;
    Object.values(S.lists).forEach(L => queue(L, Object.assign(me(), { k: "p" })));
  }
  const relayState = {};
  function connect(url) {
    let ws;
    try { ws = new WebSocket(url); } catch { relayState[url] = false; return setTimeout(() => connect(url), 15000); }
    ws.onopen = () => { sockets.set(url, ws); relayState[url] = true; subscribe(ws); announce(); sayHi(); emit(); };
    ws.onmessage = e => { try { const a = JSON.parse(e.data); if (a[0] === "EVENT") onEvent(a[2]); } catch {} };
    ws.onerror = () => {};
    ws.onclose = () => { sockets.delete(url); relayState[url] = false; emit(); setTimeout(() => connect(url), 15000); };
  }
  function resubscribe() { for (const ws of sockets.values()) if (ws.readyState === 1) subscribe(ws); }
  function listsChanged() {
    resubscribe(); announce(); sayHi();
    for (const p of peers.values()) send(p, hello(false));
  }

  // ------------------------------------------------------------ journal des connexions (comme ConnLog.kt, propre à ce PC)
  function logPeers() {
    const t = Date.now();
    const live = new Map();
    for (const p of peers.values()) { const d = p.of || p.dev; if (S.ident && d === S.ident.dev) continue; live.set(d, p.name); }
    let ch = false;
    for (const e of S.connlog) if (e.open) { if (live.has(e.dev)) e.end = t; else { e.end = t; e.open = false; ch = true; } }
    const opened = new Set(S.connlog.filter(e => e.open).map(e => e.dev));
    for (const [d, n] of live) if (!opened.has(d)) { S.connlog.push({ dev: d, name: n || "", via: "par Internet", start: t, end: t, open: true }); ch = true; }
    S.connlog = S.connlog.filter(e => t - e.end < 30 * 86400000);
    save(); if (ch) emit();
  }

  // ------------------------------------------------------------ cartes de fidélité (comme Cards.kt) et écran Listes
  // passages en caisse (tri par usage) : union, 60 derniers jours, 50 au plus ; jamais envoyés en ligne
  const USE_MS = 60 * 86400000;
  function mergeUses(a, b) { const t = Date.now(); return [...new Set([...(a || []), ...(b || [])])].filter(x => t - x < USE_MS).sort((x, y) => x - y).slice(-50); }
  function cardUse(id) {
    const c = S.cards.list.find(x => x.id === id); if (!c) return;
    const u = c.uses || [], t = Date.now(); if (u.length && t - u[u.length - 1] < 60000) return;
    c.uses = mergeUses(u, [t]); save(); emit(); sayHi();
  }
  function cardPut(c) {
    const l = S.cards.list, i = l.findIndex(x => x.id === c.id);
    c = Object.assign({}, c, { up: Math.max(Date.now(), (c.up || 0) + 1), uses: mergeUses(i >= 0 ? l[i].uses : [], c.uses) });
    if (i >= 0) l[i] = c; else l.push(c);
    save(); emit(); sayHi(); return c;
  }
  function cardDelete(id) {
    S.cards.list = S.cards.list.filter(c => c.id !== id); S.cards.del[id] = Date.now();
    filePut("card:" + id, null).catch(() => {});
    save(); emit(); sayHi();
  }
  const cardPhoto = id => fileGet("card:" + id);
  async function setCardPhoto(id, blob) { await filePut("card:" + id, blob); sayHi(); }
  function mergeCards(o) {
    let ch = false; const l = S.cards.list;
    for (const [id, t] of Object.entries(o.del || {})) {
      if (t > (S.cards.del[id] || 0)) { S.cards.del[id] = t; ch = true; }
      const i = l.findIndex(c => c.id === id); if (i >= 0 && (l[i].up || 0) <= t) { l.splice(i, 1); ch = true; }
    }
    for (const r of o.list || []) {
      if (!r || !r.id || (S.cards.del[r.id] ?? -1) >= (r.up || 0)) continue;
      const i = l.findIndex(c => c.id === r.id);
      if (i < 0) { l.push(r); ch = true; continue; }
      const base = (r.up || 0) > (l[i].up || 0) ? r : l[i], m = Object.assign({}, base, { uses: mergeUses(l[i].uses, r.uses) });
      if (JSON.stringify(m) !== JSON.stringify(l[i])) { l[i] = m; ch = true; }
    }
    if (ch) { save(); emit(); }
  }
  const missing = new Set();
  async function missingPhotos() {
    const out = [];
    for (const c of S.cards.list) if (c.photo && !(await cardPhoto(c.id))) out.push(c.id);
    missing.clear(); out.forEach(x => missing.add(x)); return out;
  }
  async function sendPhoto(id) {
    const b = await cardPhoto(id); if (!b) return;
    const bytes = new Uint8Array(await b.arrayBuffer()); let s = "";
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    const d = btoa(s), parts = d.match(/[\s\S]{1,24000}/g) || [""];
    parts.forEach((x, i) => queue(selfChan(), { k: "photo", id, i, c: parts.length, d: x }));
  }
  const photoParts = new Map();
  async function onPhoto(m) {
    if (!m.id || !(m.c >= 1 && m.c <= 400) || !(m.i >= 0 && m.i < m.c) || !S.cards.list.some(c => c.id === m.id)) return;
    let b = photoParts.get(m.id); if (!b || b.length !== m.c) { b = new Array(m.c).fill(null); photoParts.set(m.id, b); }
    b[m.i] = m.d || ""; if (b.some(x => x === null)) return;
    photoParts.delete(m.id);
    const bin = atob(b.join("")), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    await filePut("card:" + m.id, new Blob([u], { type: "image/jpeg" })); emit();
  }
  // ------------------------------------------------------------ couleurs (2.6.8), jamais envoyées aux autres participants
  const PALETTE = [0xE03131, 0xA51D1D, 0xC2255C, 0xF06595, 0x9C36B5, 0x7048E8, 0x2A4BC8, 0x1C7ED6, 0x1864AB, 0x4DABF7,
    0x1098AD, 0x0CA678, 0x087F5B, 0x2F9E44, 0x74B816, 0xC9C400, 0xFAB005, 0xE67700, 0xF76707, 0x8D5524, 0x868E96, 0x212529].map(c => 0xFF000000 + c);
  // 2.7.2 : cartes de fidélité = 48 couleurs rangées par teinte ; blanc proposé partout en plus
  const PALETTE48 = [0xFF8787, 0xFF6B6B, 0xE03131, 0xA51D1D, 0x7A1F2B, 0xC4552B, 0xFFA94D, 0xF76707, 0xE67700, 0x8D5524, 0x5C3A1E, 0xC29A5B,
    0xFAB005, 0xD4A017, 0xC9C400, 0x7D7A3A, 0x94D82D, 0x74B816, 0x5C7A1F, 0x2F9E44, 0x38D9A9, 0x12B886, 0x0CA678, 0x087F5B,
    0x22B8CF, 0x1098AD, 0x0B7285, 0x4DABF7, 0x1C7ED6, 0x4A6FA5, 0x1864AB, 0x748FFC, 0x2A4BC8, 0x1B2A6B, 0xB197FC,
    0x7048E8, 0xCC5DE8, 0x9C36B5, 0x5A1F5C, 0xFAA2C1, 0xF06595, 0xD6336C, 0xC2255C, 0x868E96, 0x6C7A91, 0x212529].map(c => 0xFF000000 + c);
  const WHITE = 0xFFFFFFFF;
  const colKey = { item: (l, i) => "i:" + l + ":" + i, list: l => "l:" + l, group: g => "g:" + g, cat: c => "c:" + c, section: k => "k:" + k };
  function colOf(key) { const p = S.col[key]; return p && p.c ? p.c : null; }
  function setCol(key, c) {
    const cur = S.col[key];
    if ((cur && cur.c ? cur.c : null) === (c || null)) return;
    S.col[key] = { c: c || 0, at: Math.max(Date.now(), ((cur && cur.at) || 0) + 1) };
    save(); emit(); sayHi();
  }
  function renameCol(oldKey, newKey) { const c = colOf(oldKey); if (!c) return; setCol(newKey, c); setCol(oldKey, null); }
  function mergeCol(o) {
    let ch = false;
    for (const [k, p] of Object.entries(o || {})) if (p && (p.at || 0) > ((S.col[k] && S.col[k].at) ?? -1)) { S.col[k] = { c: Number(p.c) || 0, at: p.at || 0 }; ch = true; }
    if (ch) { save(); emit(); }
  }
  function setLay(l) { S.lay = Object.assign({}, l, { at: Math.max(Date.now(), (S.lay.at || 0) + 1) }); save(); emit(); sayHi(); }

  // ------------------------------------------------------------ canal personnel avec le téléphone
  function browserName() {
    const u = navigator.userAgent;
    return /Edg\//.test(u) ? "Edge" : /Firefox\//.test(u) ? "Firefox" : /Chrome\//.test(u) ? "Chrome" : /Safari\//.test(u) ? "Safari" : "Navigateur";
  }
  const listRefs = () => Object.values(S.lists).map(L => ({ id: L.id, key: L.key, name: state(L).name }));
  function sayHi() {
    const gone = Object.keys(S.gone).filter(id => Date.now() - S.gone[id] < 30 * 86400000).map(id => ({ id, at: S.gone[id] }));
    queue(selfChan(), { k: "hi", tid: S.tid, ver: VERSION, ua: browserName(), lists: S.ident ? listRefs() : [], gone,
      back: Object.keys(S.back).map(id => ({ id, at: S.back[id] })),
      lay: S.lay, cards: S.cards, col: S.col, need: [...missing] });
  }
  let onLinked = null, onUnlinked = null;
  function onSelf(m) {
    if (m.k === "bye") return unlinkLocal();
    if (m.k === "photo") return onPhoto(m);
    if (m.k !== "id" || !m.dev) return;
    const first = !S.ident;
    if (S.ident && S.ident.dev !== m.dev) return;
    S.ident = { dev: m.dev, name: m.name || (S.ident && S.ident.name) || "", pro: !!m.pro };
    if (first) {
      S.linkedAt = Date.now();
      if (m.org && Array.isArray(m.org.cats) && m.org.cats.length) S.cats = m.org.cats;
      if (m.org && m.org.prod) S.prod = m.org.prod;
    }
    S.phoneSeen = Date.now();
    // téléphone 2.6.0 et plus : écran Listes et cartes de fidélité
    if (m.lay && (m.lay.at || 0) > (S.lay.at || 0)) S.lay = m.lay.arch ? m.lay : Object.assign({}, m.lay, { arch: S.lay.arch || [] }); // téléphone d'avant les archives (2.9.31) : on garde celles d'ici
    if (m.cards) mergeCards(m.cards);
    if (m.col) mergeCol(m.col);
    (m.need || []).slice(0, 5).forEach(id => sendPhoto(id));
    missingPhotos();
    let added = false;
    for (const id of Object.keys(S.back)) if (!(m.gone || []).includes(id) || Date.now() - S.back[id] > 30 * 86400000) delete S.back[id];
    for (const id of m.gone || []) if (S.lists[id] && !S.back[id]) { delete S.lists[id]; S.gone[id] = Date.now(); added = true; }
    for (const r of m.lists || []) {
      if (!r.id || !r.key || S.lists[r.id] || (m.gone || []).includes(r.id)) continue;
      if (S.gone[r.id] && Date.now() - S.gone[r.id] < 60000) continue; // supprimée ici à l'instant
      delete S.gone[r.id];
      S.lists[r.id] = { id: r.id, key: r.key, ops: [] }; S.names[r.id] = r.name || ""; added = true;
    }
    save(); emit();
    if (added || first) listsChanged();
    if (first) { if (onLinked) onLinked(); setTimeout(() => Object.values(S.lists).forEach(L => markSeen(state(L))), 20000); }
  }
  async function unlinkLocal() {
    try { localStorage.removeItem(STORE); } catch {}
    await fileClear().catch(() => {});
    S = null;
    if (onUnlinked) onUnlinked(); else location.reload();
  }
  async function unlink() {
    for (let i = 0; i < 3; i++) queue(selfChan(), { k: "bye", tid: S.tid });
    await new Promise(r => setTimeout(r, 2500));
    unlinkLocal();
  }

  // ------------------------------------------------------------ photos et documents (Blossom, comme Blossom.kt)
  const bfail = {};
  async function blossomAuth(hash) {
    const now = Math.floor(Date.now() / 1000);
    const tags = [["t", "upload"], ["x", hash], ["expiration", String(now + 600)]];
    const ser = JSON.stringify([0, PUB, now, 24242, tags, "Upload"]);
    const id = sha256(ser);
    const ev = { id: hex(id), pubkey: PUB, created_at: now, kind: 24242, tags, content: "Upload", sig: sign(S.priv, id) };
    return btoa(unescape(encodeURIComponent(JSON.stringify(ev))));
  }
  async function upload(key, bytes) {
    const e = await encryptFile(key, bytes);
    const hash = hex(new Uint8Array(await crypto.subtle.digest("SHA-256", e)));
    const ok = [];
    for (const s of BLOSSOM) {
      if (ok.length >= 2) break;
      try {
        const r = await fetch(s + "/upload", { method: "PUT", headers: { "Authorization": "Nostr " + await blossomAuth(hash), "X-SHA-256": hash, "Content-Type": "application/octet-stream" }, body: e });
        if (r.ok) ok.push(s);
      } catch {}
    }
    return [hash, ok];
  }
  async function download(key, hash, servers) {
    for (const s of [...new Set([...(servers || []), ...BLOSSOM])]) {
      try {
        const r = await fetch(s + "/" + hash); if (!r.ok) continue;
        const e = new Uint8Array(await r.arrayBuffer());
        if (hex(new Uint8Array(await crypto.subtle.digest("SHA-256", e))) !== hash) continue;
        const p = await decryptFile(key, e); if (p) return p;
      } catch {}
    }
    return null;
  }
  /** Le fichier d'une photo ou d'un document (Blob), téléchargé si besoin. */
  async function ticketFile(listId, t) {
    const have = await fileGet(t.id); if (have) return have;
    if (!t.blob) return null;
    const L = S.lists[listId]; if (!L) return null;
    const bytes = await download(L.key, t.blob, t.srv); if (!bytes) return null;
    const b = new Blob([bytes], { type: t.mime || "application/octet-stream" });
    await filePut(t.id, b); return b;
  }
  let bRunning = false;
  async function blossomRound() {
    if (bRunning || !S || !S.ident) return; bRunning = true;
    try {
      for (const L of Object.values(S.lists)) {
        for (const t of state(L).tickets) {
          if ((t.blob && (t.srv || []).some(s => BLOSSOM.includes(s))) || !S.myFiles.includes(t.id) || (bfail[t.id] || 0) > Date.now()) continue;
          const f = await fileGet(t.id); if (!f) continue;
          const [hash, ok] = await upload(L.key, new Uint8Array(await f.arrayBuffer()));
          if (ok.length) op(L.id, "blob", t.id, { x: hash, srv: ok });
          else bfail[t.id] = Date.now() + 60000;
        }
      }
    } finally { bRunning = false; }
  }

  // ------------------------------------------------------------ démarrage
  function start() {
    RELAYS.forEach(connect);
    setInterval(() => {
      announce(); sayHi();
      const now = Date.now();
      for (const p of [...peers.values()]) {
        if (p.gap && now - p.gap > 10000 && p.ready.size) { p.in = Math.min(...p.ready.keys()); deliver(p); }
        if (now - (p.last || 0) > 75000) { peers.delete(p.dev); emit(); }
      }
      logPeers();
    }, 20000);
    setInterval(blossomRound, 30000);
  }

  // ------------------------------------------------------------ ListUp Pro (comme data/Pro.kt) : le PC suit son téléphone
  const PRO = { LISTS: 2, ITEMS: 15, PEOPLE: 3, CARDS: 2 };
  const isPro = () => !!(S.ident && S.ident.pro);
  const listPro = st => (!st.creator || (S.ident && st.creator === S.ident.dev)) ? isPro() : !!st.pro;
  function proCount(kind) {
    const lay = S.lay || {}, ex = lay.ex || {}, trash = lay.trash || {};
    return Object.values(S.lists).map(state).filter(st => st.kindKey === kind && S.ident && st.creator === S.ident.dev && !ex[st.id] && !trash[st.id]).length;
  }
  /** Cartes de fidélité qu'on peut encore ajouter (2 au plus en gratuit). */
  const cardsRoom = () => isPro() ? Infinity : Math.max(0, PRO.CARDS - ((S.cards && S.cards.list) || []).length);
  /** null si permis, sinon la limite touchée : « lists:<type> », « items », « people » ou « cards ». */
  function proLimit(what, arg) {
    if (isPro()) return null;
    if (what === "card") return cardsRoom() > 0 ? null : "cards";
    if (what === "list") return proCount(arg) < PRO.LISTS ? null : "lists:" + arg;
    const L = S.lists[arg]; if (!L) return null;
    const st = state(L); if (listPro(st)) return null;
    // listes d'exemple : jamais limitées en articles
    if (what === "item") return st.kindKey !== "shop" || ((S.lay || {}).ex || {})[st.id] || st.items.length < PRO.ITEMS ? null : "items";
    if (what === "invite") return st.members.filter(m => m.active).length < PRO.PEOPLE ? null : "people";
    return null;
  }

  /** 2.8.8 : prénom changé sur le PC : le téléphone le reçoit et le diffuse dans les listes (op « member »). */
  function renameMe(name) {
    name = String(name || "").trim(); if (!name || !S.ident || name === S.ident.name) return;
    S.ident.name = name; save();
    queue(selfChan(), { k: "name", name });
  }

  G.LU = {
    VERSION, get S() { return S; }, state, on, emit, save, saveNow, start, createList, createNote, setNoteText, deleteList, deleteLocal, removeMember, addItem, editItem,
    setStatus, deleteItem, setMatch, setPrice, restore, rename, ask, answer, addTicket, deleteTicket, ticketFile, inviteText, unread, markSeen, unlink, arrivals,
    setStore, broadcastLayout, rememberProduct, conflicts, dismissConflict, keepAlert, cardPut, cardDelete, cardPhoto, setCardPhoto, setLay, logPeers, PALETTE, PALETTE48, WHITE, colKey, colOf, setCol, renameCol,
    peers, relayState, listsChanged, sayHi, renameMe, PRO, isPro, listPro, proLimit, cardsRoom, qrText: () => "listup-pc:" + S.pid + "." + S.pkey,
    set onLinked(f) { onLinked = f; }, set onUnlinked(f) { onUnlinked = f; },
    _bk: { fileGet, filePut, fileDel, merge, mergeCol, saveChecked }, // pour backup.js
    _t: { sha256, hex, sign, pubKey, topic, encryptStr, decryptStr, encryptFile, decryptFile, onEvent },
  };
})(typeof window !== "undefined" ? window : globalThis);
