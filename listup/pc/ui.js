/* ListUp sur PC : l'interface (maquette validée le 5 décembre 2026). Fichier assemblé par pc-src/build.py depuis pc-src/ui/*.js : modifier les morceaux, pas ce fichier. */
(function () {
  "use strict";
  const app = document.getElementById("app"), modal = document.getElementById("modal"), toastEl = document.getElementById("toast");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const S = () => LU.S;

  // ------------------------------------------------------------ icônes (Material, comme l'appli)
  const P = {
    // 2.9.31 : mêmes dessins que ui/Fiche.kt
    ask: "M12 3C7 3 3 6.6 3 11c0 2.4 1.2 4.5 3 6v4l4-2.2c.7.1 1.3.2 2 .2 5 0 9-3.6 9-8s-4-8-9-8zm1 12h-2v-2h2v2zm0-3h-2c0-2.5 2-2.3 2-3.8 0-.6-.4-1-1-1s-1 .4-1 1H9c0-1.7 1.3-3 3-3s3 1.3 3 3c0 1.9-2 2.1-2 3.8z",
    caladd: "M19 4h-1V2h-2v2H8V2H6v2H5C3.9 4 3 4.9 3 6v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zM11 12h2v2h2v2h-2v2h-2v-2H9v-2h2z",
    flag: "M14.4 6 14 4H5v17h2v-7h5.6l.4 2h7V6z",
    file: "M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 7V3.5L18.5 9H13z",
    archive: "M20.54 5.23l-1.39-1.68C18.88 3.21 18.47 3 18 3H6c-.47 0-.88.21-1.16.55L3.46 5.23C3.17 5.57 3 6.02 3 6.5V19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6.5c0-.48-.17-.93-.46-1.27zM12 17.5L6.5 12H10v-2h4v2h3.5L12 17.5zM5.12 5l.81-1h12l.94 1H5.12z",
    history: "M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z",
    up2: "M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8z",
    down2: "M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8z",
    equal: "M20 9H4v2h16V9zM4 15h16v-2H4v2z",
    pin: "M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z",
    pinoff: "M14 4v5c0 1.12.37 2.16 1 3H9c.65-.86 1-1.9 1-3V4h4m3-2H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3V4h1c.55 0 1-.45 1-1s-.45-1-1-1z",
    fbold: "M15.6 10.79c.97-.67 1.65-1.77 1.65-2.79 0-2.26-1.75-4-4-4H7v14h7.04c2.09 0 3.71-1.7 3.71-3.79 0-1.52-.86-2.82-2.15-3.42zM10 6.5h3c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-3v-3zm3.5 9H10v-3h3.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5z",
    fital: "M10 4v3h2.21l-3.42 8H6v3h8v-3h-2.21l3.42-8H18V4z",
    funder: "M12 17c3.31 0 6-2.69 6-6V3h-2.5v8c0 1.93-1.57 3.5-3.5 3.5S8.5 12.93 8.5 11V3H6v8c0 3.31 2.69 6 6 6zm-7 2v2h14v-2H5z",
    fstrike: "M10 19h4v-3h-4v3zM5 4v3h5v3h4V7h5V4H5zM3 14h18v-2H3v2z",
    fcheck: "M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z",
    ful: "M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5zm0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5zM7 19h14v-2H7v2zm0-6h14v-2H7v2zm0-8v2h14V5H7z",
    fol: "M2 17h2v.5H3v1h1v.5H2v1h3v-4H2v1zm1-9h1V4H2v1h1v3zm-1 3h1.8L2 13.1v.9h3v-1H3.2L5 10.9V10H2v1zm5-6v2h14V5H7zm0 14h14v-2H7v2zm0-6h14v-2H7v2z",
    ftitle: "M5 4v3h5.5v12h3V7H19V4z",
    findent: "M3 21h18v-2H3v2zM3 8v8l4-4-4-4zm8 9h10v-2H11v2zM3 3v2h18V3H3zm8 6h10V7H11v2zm0 4h10v-2H11v2z",
    foutdent: "M11 17h10v-2H11v2zm-8-5l4 4V8l-4 4zm0 9h18v-2H3v2zM3 3v2h18V3H3zm8 6h10V7H11v2zm0 4h10v-2H11v2z",
    fhl: "M6 14l3 3v5h6v-5l3-3V9H6v5zm5-12h2v3h-2V2zM3.5 5.88l1.41-1.41 2.12 2.12L5.62 8 3.5 5.88zm13.46.71 2.12-2.12 1.41 1.41L18.38 8l-1.42-1.41z",
    flink: "M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z",
    fclear: "M3.27 5 2 6.27l6.97 6.97L6.5 19h3l1.57-3.66L16.73 21 18 19.73 3.55 5.27 3.27 5zM6 5v.18L8.82 8h2.4l-.72 1.68 2.1 2.1L14.21 8H20V5H6z",
    msg: "M21 6h-2v9H6v2c0 .55.45 1 1 1h11l4 4V7c0-.55-.45-1-1-1zm-4 6V3c0-.55-.45-1-1-1H3c-.55 0-1 .45-1 1v14l4-4h10c.55 0 1-.45 1-1z",
    later: "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z",
    act: "M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20zM12 3.9a8.1 8.1 0 1 1 0 16.2a8.1 8.1 0 1 1 0-16.2zM10.9 6.4h2.2l4.2 10.6h-2.3l-.9-2.5h-4.2l-.9 2.5H6.7zM10.6 12.6h2.8L12 8.8z",
    cal: "M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zM9 14H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2z",
    chevl: "M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z",
    chevr: "M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z",
    refresh: "M17.65 6.35A7.96 7.96 0 0 0 12 4a8 8 0 1 0 7.73 10h-2.08A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z",
    plus: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
    ok: "M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
    back: "M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z",
    drag: "M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z",
    share: "M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
    shop: "M22 7h-9v2h9V7zm0 8h-9v2h9v-2zM5.54 11 2 7.46l1.41-1.41 2.12 2.12 4.24-4.24 1.41 1.41L5.54 11zm0 8L2 15.46l1.41-1.41 2.12 2.12 4.24-4.24 1.41 1.41L5.54 19z",
    cart: "M18 7l-1.41-1.41-6.34 6.34 1.41 1.41L18 7zm4.24-1.41L11.66 16.17 7.48 12l-1.41 1.41L11.66 19l12-12-1.42-1.41zM.41 13.41 6 19l1.41-1.41L1.83 12 .41 13.41z",
    docs: "M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM9 2 7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9z",
    pc: "M20 18c1.1 0 1.99-.9 1.99-2L22 6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2H0v2h24v-2h-4zM4 6h16v10H4V6z",
    person: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
    book: "M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z",
    tune: "M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z",
    more: "M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z",
    del: "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
    x: "M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
    down: "M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6z",
    up: "M7.41 15.41 12 10.83l4.59 4.58L18 14l-6-6-6 6z",
    right: "M8.59 16.59 13.17 12 8.59 7.41 10 6l6 6-6 6z",
    card: "M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z",
    note: "M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z",
    search: "M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
    vcards: "M20 13H3c-.55 0-1 .45-1 1v6c0 .55.45 1 1 1h17c.55 0 1-.45 1-1v-6c0-.55-.45-1-1-1zm0-10H3c-.55 0-1 .45-1 1v6c0 .55.45 1 1 1h17c.55 0 1-.45 1-1V4c0-.55-.45-1-1-1z",
    vlines: "M4 15h16v-2H4v2zm0 4h16v-2H4v2zm0-8h16V9H4v2zm0-6v2h16V5H4z",
    widgets: "M13 13v8h8v-8h-8zM3 21h8v-8H3v8zM3 3v8h8V3H3zm13.66-1.31L11 7.34 16.66 13l5.66-5.66-5.66-5.65z",
    boxon: "M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z",
    boxoff: "M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z",
    folder: "M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z",
    warn: "M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z",
    store: "M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z",
    sharei: "M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z",
    scan: "M9.5 6.5v3h-3v-3h3M11 5H5v6h6V5zm-1.5 9.5v3h-3v-3h3M11 13H5v6h6v-6zm6.5-6.5v3h-3v-3h3M19 5h-6v6h6V5zm-6 8h1.5v1.5H13V13zm1.5 1.5H16V16h-1.5v-1.5zM16 13h1.5v1.5H16V13zm-3 3h1.5v1.5H13V16zm1.5 1.5H16V19h-1.5v-1.5zM16 16h1.5v1.5H16V16zm1.5-1.5H19V16h-1.5v-1.5zm0 3H19V19h-1.5v-1.5zM22 7h-2V4h-3V2h5v5zm0 15v-5h-2v3h-3v2h5zM2 22h5v-2H4v-3H2v5zM2 2v5h2V4h3V2H2z",
    edit: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
    eye: "M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z",
    eyeoff: "M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46A11.8 11.8 0 0 0 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78 3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z",
    link: "M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z",
    chart: "M3.5 18.49l6-6.01 4 4L22 6.92l-1.41-1.41-7.09 7.97-4-4L2 16.99z",
    delforever: "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zm2.46-7.12 1.41-1.41L12 12.59l2.12-2.12 1.41 1.41L13.41 14l2.12 2.12-1.41 1.41L12 15.41l-2.12 2.12-1.41-1.41L10.59 14l-2.13-2.12zM15.5 4l-1-1h-5l-1 1H5v2h14V4z",
    undo: "M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z",
    redo: "M18.4 10.6C16.55 8.99 14.15 8 11.5 8c-4.65 0-8.58 3.03-9.96 7.22L3.9 16c1.05-3.19 4.05-5.5 7.6-5.5 1.95 0 3.73.72 5.12 1.88L13 16h9V7l-3.6 3.6z",
    check: "M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
    img: "M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z",
    kbd: "M20 5H4c-1.1 0-1.99.9-1.99 2L2 17c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm-9 3h2v2h-2V8zm0 3h2v2h-2v-2zM8 8h2v2H8V8zm0 3h2v2H8v-2zm-1 2H5v-2h2v2zm0-3H5V8h2v2zm9 7H8v-2h8v2zm0-4h-2v-2h2v2zm0-3h-2V8h2v2zm3 3h-2v-2h2v2zm0-3h-2V8h2v2z",
    cam: "M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM9 2 7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9z",
    clip: "M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5a2.5 2.5 0 0 1 5 0v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5a2.5 2.5 0 0 0 5 0V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z",
    moreh: "M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z",
    docscan: "M7 3H4v3H2V1h5v2zm15 3V1h-5v2h3v3h2zM7 21H4v-3H2v5h5v-2zm13-3v3h-3v2h5v-5h-2zM17 6H7v12h10V6zm2 12c0 1.1-.9 2-2 2H7c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2v12zM15 8H9v2h6V8zm0 3H9v2h6v-2zm0 3H9v2h6v-2z",
    upload: "M9 16h6v-6h4l-7-7-7 7h4v6zm-4 2h14v2H5v-2z",
    download: "M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z",
    key: "M12.65 10C11.83 7.67 9.61 6 7 6c-3.31 0-6 2.69-6 6s2.69 6 6 6c2.61 0 4.83-1.67 5.65-4H17v4h4v-4h2v-4H12.65zM7 14c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z",
    okc: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z",
    lock: "M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z",
    sun: "M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7 1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm-1 16.95h2V19.5h-2v2.95zm-7.45-3.91 1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8z",
    copy: "M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z",
    arrow: "M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z",
    cartic: "M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1.003 1.003 0 0 0 20 4H5.21l-.94-2H1z",
  };
  const ic = (k, fill = "#5b6276", s = 24) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24"><path fill="${fill}"${k === "act" ? ' fill-rule="evenodd"' : ""} d="${P[k]}"/></svg>`;
  const BLUE = "#2a4bc8";
  /** Agrandir (2.9.32, choix A2) : quatre coins en hauteur, comme ExpandButton du téléphone. */
  const EXPAND = `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${BLUE}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7.5V3h4M14 3h4v4.5M18 16.5V21h-4M10 21H6v-4.5"/></svg>`;
  /** 2.9.19 : logo code-barres, toujours dans un rectangle (bouton de la fiche, produits déjà scannés), comme BarcodeLogo du téléphone. */
  const bcLogo = h => `<svg aria-hidden="true" width="${h * 1.5}" height="${h}" viewBox="0 0 30 20"><rect x="1" y="1" width="28" height="18" rx="4" fill="#fff" stroke="${BLUE}" stroke-width="1.8"/><path fill="${BLUE}" d="M6.67 4.75h1.67v10.5H6.67zM9.17 4.75H10v10.5h-.83zM10.83 4.75h2.5v10.5h-2.5zM14.17 4.75H15v10.5h-.83zM16.67 4.75h1.67v10.5h-1.67zM19.17 4.75H20v10.5h-.83zM20.83 4.75h2.5v10.5h-2.5z"/></svg>`;
  const OKGREEN = "#2f9e44"; // coches de validation (2.9.14), comme OkGreen du téléphone

  // ------------------------------------------------------------ catégories (comme Categories.kt)
  const OTHER = "Autre";
  const DEFAULTS = ["Fruits et légumes", "Boulangerie", "Boucherie", "Poissonnerie", "Frais", "Crèmerie", "Épicerie salée", "Épicerie sucrée", "Surgelés", "Boissons", "Hygiène", "Entretien", "Animaux", OTHER];
  const DICO = window.LU_DATA.dico; // data/rayons.tsv (commun avec le téléphone), généré par data/gen.py
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const normalize = s => String(s).toLowerCase().trim().replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFD").replace(/[̀-ͯ]/g, "");
  function guess(name) {
    const n = " " + normalize(name).replace(/[^a-z0-9' -]/g, " ") + " ";
    let best = null, len = 0;
    for (const [cat, words] of Object.entries(DICO)) for (const w of words)
      if (w.length > len && new RegExp("[ '-]" + reEsc(w) + "(s|x)?[ '-]").test(n)) { best = cat; len = w.length; }
    return best;
  }
  // rayon Frais (2.6.9) : ajouté juste avant Crèmerie si l'organisation reçue ne l'a pas encore
  const withFresh = l => { if (l.includes("Frais")) return l; const m = l.slice(); let i = m.indexOf("Crèmerie"); if (i < 0) i = m.indexOf(OTHER); m.splice(i < 0 ? m.length : i, 0, "Frais"); return m; };
  const cats = () => S().cats && S().cats.length ? (S().cats.includes("Frais") ? S().cats : (S().cats = withFresh(S().cats))) : DEFAULTS;
  function categoryOf(x) {
    const g = guess(x.name);
    const ray = x.ray === "Crèmerie" && g === "Frais" ? g : x.ray;
    const c = S().prod[normalize(x.name)] || ray || g || OTHER;
    return cats().includes(c) ? c : OTHER;
  }
  const catIndex = c => { const l = cats(); const i = l.indexOf(c); return i >= 0 ? i : (l.indexOf(OTHER) >= 0 ? l.indexOf(OTHER) : l.length); };
  // ajoute une catégorie (avant « Autre ») ; renvoie son nom tel qu'enregistré (« bio » → « Bio » s'il existe)
  function addCategory(cat) {
    const c = String(cat || "").trim(); if (!c) return null;
    const found = cats().find(x => x.toLowerCase() === c.toLowerCase()); if (found) return found;
    const l = cats().slice(); const i = l.indexOf(OTHER); l.splice(i < 0 ? l.length : i, 0, c); S().cats = l; LU.save();
    return c;
  }
  function setCategory(name, cat) {
    const c = addCategory(cat); if (!c) return;
    S().prod[normalize(name)] = c; LU.save(); pruneCategories();
  }
  const ownCat = c => !DEFAULTS.includes(c);
  // 2.7.4 (comme Repo.pruneCategories) : une catégorie vidée n'est plus affichée ; une catégorie créée qui n'a plus aucun
  // produit rangé dedans (dans aucune liste) est retirée. Un produit pris ou reporté garde la sienne, qui revient avec lui.
  function pruneCategories() {
    const used = new Set(Object.values(S().prod));
    Object.values(S().lists).forEach(L => LU.state(L).items.forEach(x => { if (x.ray) used.add(x.ray); }));
    const gone = cats().filter(c => ownCat(c) && c !== OTHER && !used.has(c));
    if (!gone.length) return;
    S().cats = cats().filter(c => !gone.includes(c));
    S().closed = S().closed.filter(k => !gone.includes(k.slice(k.indexOf("|") + 1)));
    LU.save();
  }
  /** Produit qui revient (décoché de Pris, remis depuis Reportés) : sa catégorie revient avec lui, recréée si besoin. */
  function restoreCategory(x) { const c = S().prod[normalize(x.name)] || x.ray; if (c && !cats().includes(c)) addCategory(c); }
  function removeCategory(c) {
    if (!ownCat(c)) return;
    S().cats = cats().filter(x => x !== c);
    for (const k of Object.keys(S().prod)) if (S().prod[k] === c) delete S().prod[k];
    S().closed = S().closed.filter(k => k.slice(k.indexOf("|") + 1) !== c);
    LU.save();
  }
  /** Partager une liste (bouton de Partager et menu ⋮ de Listes) : menu de partage du système quand le navigateur l'a, sinon copie. */
  async function shareList(listId) {
    if (proBlocked("invite", listId)) return;
    const t = LU.inviteText(listId, categoryOf);
    if (navigator.share) { try { await navigator.share({ title: "ListUp", text: t }); } catch {} }
    else { try { await navigator.clipboard.writeText(t); toast("Lien copié : collez-le dans un mail ou un message."); } catch { showCopy("Copiez le lien", t); } }
  }
  function newCategory(cb) { askText("Nouvelle catégorie", "", "Créer", n => cb(addCategory(n))); }
  function mine(listId, items) {
    const ord = S().order[listId]; if (!ord) return items;
    const pos = new Map(ord.map((id, i) => [id, i]));
    return items.map((x, i) => [x, i]).sort((a, b) => (pos.has(a[0].id) ? pos.get(a[0].id) : pos.size + a[1]) - (pos.has(b[0].id) ? pos.get(b[0].id) : pos.size + b[1])).map(p => p[0]);
  }

  // ------------------------------------------------------------ magasins (comme Stores.kt) : logo pris sur le site de l'enseigne
  const STORES = window.LU_DATA.stores.map(([name, domain, color]) => ({ name, domain, color })); // data/enseignes.tsv, généré par data/gen.py
  const snorm = s => normalize(s).replace(/[^a-z0-9 ]/g, " ").trim();
  const findStore = st => { if (!st || !st.trim()) return null; const n = snorm(st).replace(/ /g, ""); return STORES.find(c => snorm(c.name).replace(/ /g, "") === n) || null; };
  const initials = st => { const w = String(st).split(/[\s.'&-]+/).filter(Boolean); return !w.length ? "?" : w.length === 1 ? w[0][0].toUpperCase() : (w[0][0] + "." + w[1][0]).toUpperCase(); };
  // logo : apple-touch-icon du site, sinon l'icône de DuckDuckGo, sinon les initiales sur la couleur de l'enseigne
  function storeLogo(st, size) {
    const c = findStore(st);
    if (!c || !c.domain) return `<span class="slogo ini" style="width:${size}px;height:${size}px;background:${c ? c.color : BLUE}">${esc(initials(st))}</span>`;
    const urls = [`https://www.${c.domain}/apple-touch-icon.png`, `https://${c.domain}/apple-touch-icon.png`, `https://icons.duckduckgo.com/ip3/${c.domain}.ico`];
    return `<img class="slogo" width="${size}" height="${size}" alt="" src="${urls[0]}" data-urls="${esc(JSON.stringify(urls.slice(1)))}" data-ini="${esc(initials(st))}" data-col="${c.color}">`;
  }
  // grand logo d'enseigne par son site (style « comme la vraie carte »)
  function domainLogo(domain, size, ini, col) {
    const urls = [`https://www.${domain}/apple-touch-icon.png`, `https://${domain}/apple-touch-icon.png`, `https://icons.duckduckgo.com/ip3/${domain}.ico`];
    return `<img class="slogo" width="${size}" height="${size}" alt="" src="${urls[0]}" data-urls="${esc(JSON.stringify(urls.slice(1)))}" data-ini="${esc(ini)}" data-col="${esc(col)}">`;
  }
  document.addEventListener("error", e => {
    const im = e.target; if (!(im instanceof HTMLImageElement) || !im.classList.contains("slogo")) return;
    const rest = JSON.parse(im.dataset.urls || "[]");
    if (rest.length) { im.dataset.urls = JSON.stringify(rest.slice(1)); im.src = rest[0]; return; }
    const sp = document.createElement("span"); sp.className = "slogo ini"; sp.style.cssText = `width:${im.width}px;height:${im.height}px;background:${im.dataset.col}`; sp.textContent = im.dataset.ini; im.replaceWith(sp);
  }, true);
  const storePill = st => { const c = findStore(st); return `<span class="spill" style="background:${c ? c.color : "#5d6680"}">${esc(st)}</span>`; };
  const sameStore = (a, b) => a && b && normalize(a).replace(/[^a-z0-9]/g, "") === normalize(b).replace(/[^a-z0-9]/g, "");
  const cardsFor = st => st ? S().cards.list.filter(c => sameStore(c.store, st)) : [];
  const knownStores = () => { const m = new Map(); for (const n of [...lists().map(l => l.store), ...S().cards.list.map(c => c.store)].filter(n => n && !isUntitled(n))) { const k = normalize(n); m.set(k, (m.get(k) || [n, 0])); m.get(k)[1]++; } return [...m.values()].sort((a, b) => b[1] - a[1]).map(x => x[0]); };


  function num(x) { if (x === Math.floor(x)) return String(x); return String(Math.round(x * 1000) / 1000).replace(".", ","); }
  /** « 3 paquets de 5 », « 2 pièces », « 1,2 kg » (3.1.0, comme formatQty de ListDoc.kt). */
  function formatQty(q, u, pack) { return u === "kg" ? num(q) + " kg" : u === "l" ? num(q) + " L" : num(q) + (pack > 1 ? (q > 1 ? " paquets de " : " paquet de ") + pack : q > 1 ? " pièces" : " pièce"); }
  const firstLine = s => String(s || "").split("\n")[0];
  const detail = x => formatQty(x.qty, x.unit, x.pack) + (x.brand && x.brand.trim() ? " · " + firstLine(MD.plain(x.brand)) : "");
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const DAY = 86400000;
  const todayUtc = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
  const LOC = () => lang() === "en" ? "en-US" : "fr-FR";
  const fmtUtc = (t, o) => new Intl.DateTimeFormat(LOC(), Object.assign({ timeZone: "UTC" }, o)).format(new Date(t));
  const capF = s => s.charAt(0).toUpperCase() + s.slice(1);
  function dueBucket(due, today, lateMatters) {
    if (!due || due <= 0) return [-Infinity + 0, "Sans date", 2];
    const d = Math.floor((due - today) / DAY);
    if (d < 0) return lateMatters ? [-Infinity, "En retard", 0] : [-Infinity, "Date passée", 1];
    if (d === 0) return [due, "Aujourd’hui"];
    if (d === 1) return [due, "Demain"];
    if (d < 7) return [due, capF(fmtUtc(due, { weekday: "long", day: "numeric", month: "long" }))];
    // ensuite, groupes comptés à partir d'aujourd'hui : « Dans 1 semaine », « Dans 2 mois », « Dans 1 an »…
    if (d < 35) { const n = Math.floor(d / 7); return [today + n * 7 * DAY, `Dans ${n} semaine${n > 1 ? "s" : ""}`]; }
    const tu = new Date(today), after = (y, m) => Date.UTC(tu.getUTCFullYear() + y, tu.getUTCMonth() + m, tu.getUTCDate());
    if (d < 365) { let n = 1; while (n < 11 && after(0, n + 1) <= due) n++; return [Math.max(after(0, n), today + 35 * DAY), `Dans ${n} mois`]; }
    let n = 1; while (after(n + 1, 0) <= due) n++;
    return [Math.max(after(n, 0), today + 365 * DAY), `Dans ${n} an${n > 1 ? "s" : ""}`];
  }
  // date de demande d'une action : celle choisie, sinon le jour de l'ajout (minuit UTC)
  const isoDay = t => { if (!t) return ""; const d = new Date(t); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`; };
  const askedDay = x => { if (x.asked > 0) return x.asked; if (x.asked < 0 || !x.addedAt) return 0; /* -1 : date de demande effacée */ const d = new Date(x.addedAt); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
  // liste partagée avec une autre personne (le PC et le connecteur sont « moi »)
  const isShared = st => st.members.some(m => m.active && m.dev !== S().ident.dev);
  const hashStr = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h & 0x7fffffff; };
  /**
   * 2.9.35 (Pascal) : une couleur par prénom, partout la même, « Moi » en rouge ; ni rouge, ni orange, ni vert pour les autres
   * (couleurs des priorités). Même règle que NameColors.kt : prénoms des Action listes, dans l'ordre où ils sont apparus.
   */
  const NAME_COLORS = ["#7B3FBF", "#0E7C86", "#C2378F", "#5B4636", "#2A4BC8", "#867000", "#4A5568", "#0A7AB5", "#6B1F5E", "#1B2A6B", "#9A5B7A", "#004D56", "#6F66B8", "#8A6D5A"];
  const lowName = s => (s || "").trim().toLowerCase();
  const isMe = (st, n) => { const k = lowName(n), me = S().ident; return !!k && (k === lowName(me.name) || st.members.some(m => m.dev === me.dev && lowName(m.name) === k)); };
  let nameMap = null, nameKey = "";
  function nameColor(st, n) {
    if (isMe(st, n)) return "#D92D20";
    const key = S().ident.name + "|" + Object.values(S().lists).map(L => L.id + L.ops.length).join();
    if (key !== nameKey) {
      const born = new Map(), see = (x, at) => { const k = lowName(x); if (k) born.set(k, Math.min(born.get(k) ?? Infinity, at)); };
      for (const l of allLists().filter(l => l.isTodo)) {
        l.members.forEach(m => { if (m.dev !== S().ident.dev) see(m.name, l.createdAt); });
        l.items.concat(l.gone.map(g => g.item)).forEach(x => { see(x.req, x.addedAt); see(x.to, x.addedAt); });
      }
      nameMap = new Map([...born].sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1)).map(x => x[0]).filter(k => k !== lowName(S().ident.name)).map((k, i) => [k, i])); nameKey = key;
    }
    return NAME_COLORS[(nameMap.get(lowName(n)) ?? hashStr(lowName(n))) % NAME_COLORS.length];
  }
  /** Prénom montré : « Moi » pour le mien. */
  const shownName = (st, n) => isMe(st, n) ? tr("Moi") : (n || "").trim();
  const NO_RESP = "Sans responsable";
  /** 2.9.23, comme Repo.leftFor : « 3 à faire · pour Arnaud (2), moi (1) », les responsables des tâches restantes. */
  function leftFor(st) {
    const left = st.items.filter(x => x.status === "todo" || x.status === "later"), by = new Map();
    for (const x of left) { if (!(x.to || "").trim()) continue; const who = isMe(st, x.to) ? "moi" : x.to.trim(), k = who.toLowerCase(), o = by.get(k); if (o) o[1]++; else by.set(k, [who, 1]); }
    const l = [...by.values()].sort((a, b) => b[1] - a[1]);
    return `${left.length} à faire` + (l.length ? " · pour " + l.map(([w, c]) => l.length > 1 || c < left.length ? `${w} (${c})` : w).join(", ") : "");
  }
  const KINDS = [["shop", "cartic", "Shopping"], ["action", "act", "Action"], ["note", "note", "Notes"]];
  const lay = () => S().lay;
  // 2.8.3 Paramètres : types de listes décochés (et « cards » pour les cartes de fidélité), comme ListsLayout.off
  // 2.9.35 : To do et Action n'en font qu'un, masqué seulement si les deux l'étaient (offFrom, RepoListsLayout.kt)
  const offSet = () => { const o = new Set(lay().off || []); if (!(o.has("todo") && o.has("action"))) o.delete("action"); o.delete("todo"); return o; };
  const kindOn = k => !offSet().has(k);
  const cardsOn = () => kindOn("cards");
  const firstKind = () => { const f = S().lay.first === "todo" ? "action" : S().lay.first || "shop"; return kindOn(f) ? f : KINDS.map(k => k[0]).find(kindOn); };
  // listes dans l'ordre choisi (le même que sur le téléphone), les nouvelles en fin
  function arranged(ls) { const pos = new Map(lay().order.map((id, i) => [id, i])); return ls.map((l, i) => [l, i]).sort((a, b) => (pos.has(a[0].id) ? pos.get(a[0].id) : pos.size + a[1]) - (pos.has(b[0].id) ? pos.get(b[0].id) : pos.size + b[1])).map(x => x[0]); }
  const groupOf = id => { const g = lay().groupOf[id]; return g && lay().groups.includes(g) ? g : null; };
  function setGroup(listId, g) {
    const l = JSON.parse(JSON.stringify(lay())); g = g && g.trim();
    if (g) { l.groupOf[listId] = g; if (!l.groups.includes(g)) l.groups.push(g); } else delete l.groupOf[listId];
    LU.setLay(l);
  }
  /** 2.9.30 : une note est toujours dans un groupe ; sans groupe enregistré, elle est dans « Principales » (toujours là). */
  const MAIN = "Principales";
  const isMain = g => !g || !g.trim() || ["principales", "main"].includes(g.trim().toLowerCase());
  const noteGroupOf = id => groupOf(id) || MAIN;
  const groupLabel = g => g === MAIN ? tr(g) : g;
  /** Ordre des groupes, « Principales » compris (2.9.32) : en premier tant qu'il n'a pas été déplacé. */
  const withMain = () => lay().groups.includes(MAIN) ? lay().groups : [MAIN, ...lay().groups];
  /** Groupes où ranger une liste : « Principales » n'y est que si une liste y est vraiment. */
  const listGroups = () => lay().groups.filter(g => g !== MAIN || Object.values(lay().groupOf).includes(g));
  /** Groupes de ces notes, dans l'ordre choisi : « Principales » (même vide), et les autres seulement s'ils ont une note. */
  const noteGroups = ns => { const used = new Set(ns.map(l => noteGroupOf(l.id))); return withMain().filter(g => g === MAIN || used.has(g)); };
  /** Glisse le groupe g à la place de to, parmi les groupes affichés vis : l'ordre affiché devient l'ordre gardé. */
  function moveGroup(g, to, vis, note) {
    const i = vis.indexOf(g), j = vis.indexOf(to); if (i < 0 || j < 0 || i === j) return;
    const next = vis.slice(); next.splice(j, 0, next.splice(i, 1)[0]);
    editLay(l => { l.groups = (note ? withMain() : l.groups).map(x => vis.includes(x) ? next.shift() : x); });
  }
  /** Range une note dans un groupe ; un groupe qui n'a plus rien disparaît. Le groupe d'arrivée se déplie. */
  function setNoteGroup(id, g) {
    const old = noteGroupOf(id); g = (g || "").trim();
    const to = g !== MAIN && lay().groups.includes(g) ? g : isMain(g) ? null : g;
    setGroup(id, to);
    if (old !== MAIN && !Object.values(lay().groupOf).includes(old)) { const l = JSON.parse(JSON.stringify(lay())); l.groups = l.groups.filter(x => x !== old); l.closed = l.closed.filter(x => x !== old); LU.setLay(l); }
    if (ui.nopen && !ui.nopen.includes(to || MAIN)) ui.nopen = ui.nopen.concat(to || MAIN);
  }
  /** Page Notes : groupe touché déplié en haut, les autres repliés dessous ; null : tous dépliés, dans leur ordre. */
  function openNotes(g) { ui.notes = true; ui.trash = null; ui.page = "lists"; ui.nq = ""; ui.occ = 0; ui.ntop = g; ui.ngroup = g; ui.nopen = g ? [g] : null; saveUi(); window.scrollTo(0, 0); render(); }
  const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const longDue = t => { const s = fmtUtc(t, new Date(t).getUTCFullYear() === new Date().getFullYear() ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "long", day: "numeric", month: "long", year: "numeric" }); return capF(s); };
  // 2.8.0 : date courte pour la ligne Demandeur · Responsable · dates · Priorité des fiches larges
  const fieldDue = t => capF(fmtUtc(t, new Date(t).getUTCFullYear() === new Date().getFullYear() ? { weekday: "short", day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" }));
  const PRIO = { 3: ["Haute", "#D92D20"], 2: ["Normale", "#E8730C"], 1: ["Basse", "#1F9A4A"] };
  const prio = p => PRIO[Math.min(3, Math.max(1, p || 2))];

  // ------------------------------------------------------------ état de l'écran
  const UIK = "listup-pc-ui";
  let ui = {}; try { ui = JSON.parse(localStorage.getItem(UIK) || "{}"); } catch {}
  ui.tab = ui.tab || "shop"; ui.sort = ui.sort || {};
  const saveUi = () => { try { localStorage.setItem(UIK, JSON.stringify({ cur: ui.cur, tab: ui.tab, sort: ui.sort, lang: ui.lang })); } catch {} };
  let dragging = null, renderPending = false;

  function toast(t) { t = tr(t); toastEl.textContent = t; toastEl.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.hidden = true, 3000); }

  const allLists = () => Object.values(S().lists).map(L => LU.state(L)).filter(st => !st.members.some(m => m.dev === S().ident.dev && !m.active));
  // 2.8.0 : listes visibles = hors corbeille ; exemples seulement ceux de la langue choisie, et si la case est cochée
  const lang = () => ui.lang || ((navigator.language || "fr").toLowerCase().startsWith("fr") ? "fr" : "en");
  const exOk = l => { const x = (lay().ex || {})[l.id]; return !x || (lay().showEx !== false && x === lang()); };
  const lists = () => allLists().filter(l => !(lay().trash || {})[l.id] && kindOn(l.kindKey) && exOk(l));
  const trashedLists = () => allLists().filter(l => (lay().trash || {})[l.id] && kindOn(l.kindKey)).sort((a, b) => lay().trash[b.id] - lay().trash[a.id]);
  // ---------- Corbeille (2.8.0, comme Repo.kt) : listes jetées, éléments jetés, rien n'est effacé sans « Vider »
  const editLay = f => { const l = JSON.parse(JSON.stringify(lay())); l.trash = l.trash || {}; l.purged = l.purged || []; l.arch = l.arch || []; f(l); LU.setLay(l); };
  const trashList = id => editLay(l => { l.trash[id] = Date.now(); l.arch = l.arch.filter(x => x !== id); });
  const untrashList = id => editLay(l => { delete l.trash[id]; });
  const purgeList = id => { LU.deleteList(id); editLay(l => { delete l.trash[id]; }); };
  function thrown(kind) {
    const L = lay(), pur = new Set(L.purged || []), since = L.since || 0;
    return allLists().filter(l => l.kindKey === kind).flatMap(l => (l.gone || []).filter(g => g.at >= since && !pur.has(l.id + ":" + g.item.id)).map(g => [l, g])).sort((a, b) => b[1].at - a[1].at);
  }
  const restoreItem = (listId, g) => LU.restore(listId, g.item.id, g.item.status);
  const purgeItems = keys => editLay(l => { l.purged = [...new Set(l.purged.concat(keys))]; });
  /** Nombre d'éléments et de listes dans la corbeille (types cochés). */
  const trashCount = () => trashedLists().length + ["shop", "action"].filter(kindOn).reduce((a, k) => a + thrown(k).length, 0);
  function emptyTrash() {
    const keys = ["shop", "action"].flatMap(k => thrown(k).map(([l, g]) => l.id + ":" + g.item.id));
    Object.keys(lay().trash || {}).forEach(id => LU.deleteList(id));
    editLay(l => { l.trash = {}; l.purged = [...new Set(l.purged.concat(keys))]; });
  }
  const THROWN = { shop: "Produits supprimés", action: "Tâches supprimées" };
  // ---------- Anglais (2.8.0) : le même dictionnaire que le téléphone (i18n.js, généré depuis i18n/en.tsv).
  // L'interface est écrite en français ; en anglais, chaque texte affiché est traduit à son arrivée dans la page.
  const EN = window.LU_EN || { exact: {}, patterns: [] };
  const PATS = EN.patterns.map(([r, t]) => [new RegExp("^(?:" + r + ")$", "s"), t]);
  const trCache = new Map();
  function tr(s) {
    if (lang() !== "en" || !s) return s;
    const m0 = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), core = m0[2];
    if (!core) return s;
    let out = EN.exact[core];
    if (out == null && trCache.has(core)) out = trCache.get(core);
    if (out == null) {
      out = core;
      for (const [re, rep] of PATS) { const m = re.exec(core); if (m) { out = rep.replace(/\$(=?)(\d)/g, (_, r, k) => r ? m[+k] || "" : tr(m[+k] || "")) /* $=1 : nom saisi, jamais traduit */; break; } }
      if (trCache.size > 5000) trCache.clear();
      trCache.set(core, out);
    }
    return m0[1] + out + m0[3];
  }
  /** Nom ou texte saisi : affiché tel quel, jamais traduit (2.9.30). */
  const raw = s => `<span translate="no">${esc(s)}</span>`;
  const NOTR = "[translate=no],textarea,input,[contenteditable],.md,.nedit,.ntext,script,style";
  function trNode(n) {
    if (lang() !== "en") return;
    if (n.nodeType === 3) { if (n.parentElement && n.parentElement.closest(NOTR)) return; const t = tr(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; return; }
    if (n.nodeType !== 1 || n.closest(NOTR)) { if (n.nodeType === 1 && (n.tagName === "INPUT" || n.tagName === "TEXTAREA") && n.placeholder) n.placeholder = tr(n.placeholder); return; }
    for (const a of ["title", "aria-label", "placeholder", "alt"]) { const v = n.getAttribute(a); if (v) { const t = tr(v); if (t !== v) n.setAttribute(a, t); } }
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let x; while ((x = w.nextNode())) {
      if (x.nodeType === 3) { if (x.parentElement && x.parentElement.closest(NOTR)) continue; const t = tr(x.nodeValue); if (t !== x.nodeValue) x.nodeValue = t; }
      else for (const a of ["title", "aria-label", "placeholder", "alt"]) { const v = x.getAttribute(a); if (v) { const t = tr(v); if (t !== v) x.setAttribute(a, t); } }
    }
  }
  new MutationObserver(ms => { if (lang() !== "en") return; for (const m of ms) { if (m.type === "characterData") trNode(m.target); else m.addedNodes.forEach(trNode); } })
    .observe(document.body, { childList: true, subtree: true, characterData: true });
  const _toast = (t) => t;
  function applyLang() { document.documentElement.lang = lang(); trNode(document.body); }
  /** 3.0.0 : fiche validée sans titre : gardée sous le nom « Sans titre », la fiche rouverte montre un titre vide (comme data/Untitled.kt). */
  const isUntitled = n => ["sans titre", "untitled"].includes(String(n || "").trim().toLowerCase());
  const titleOf = n => isUntitled(n) ? "" : n || "";
  // ---------- Derniers prix (2.8.0, comme Repo.priceHistory)
  const OLDP = /Prix au (\d{1,2}\/\d{1,2}\/\d{2,4})(?: chez (.+?))? : (\d+),(\d{2}) €/;
  const dayOfFr = t => { const m = /(\d{1,2})\/(\d{1,2})\/(\d{2,4})/.exec(t || ""); if (!m) return 0; const y = +m[3] < 100 ? 2000 + +m[3] : +m[3]; return Date.UTC(y, +m[2] - 1, +m[1]); };
  const withoutOldPrices = b => String(b || "").includes("Prix au ") ? String(b).split("\n").filter(l => !OLDP.test(l)).join("\n").trim() : String(b || "");
  function priceHistory(name) {
    const n = normalize(name); if (!n || isUntitled(name)) return []; // sans titre : aucun point commun entre eux
    const out = [], seen = new Set();
    for (const st of lists().filter(l => !l.isTodo && !l.isNote)) {
      const mine = st.items.filter(i => normalize(i.name) === n), ids = new Set(mine.map(i => i.id));
      (st.prices || []).filter(p => ids.has(p.item)).forEach(p => out.push({ cents: p.cents, day: p.day || p.at, store: p.store, list: st.name, listId: st.id, itemId: p.item, key: p.key, unit: p.unit }));
      mine.forEach(x => String(x.brand || "").split("\n").forEach(line => { const m = OLDP.exec(line); if (m) out.push({ cents: +m[3] * 100 + +m[4], day: dayOfFr(m[1]), store: m[2] || "", list: st.name, listId: st.id, itemId: x.id, key: "", line, unit: x.unit === "piece" ? "piece" : "" }); }));
    }
    // un prix et sa copie sous le même nom : une seule fois, l'original d'abord
    const isCopy = p => String(p.key || "").startsWith("c:"), roots = new Set();
    return out.sort((a, b) => isCopy(a) - isCopy(b)).filter(p => { const k = priceRoot(p); return !roots.has(k) && !!roots.add(k); }).sort((a, b) => a.day - b.day || isCopy(b) - isCopy(a)); // même jour : le prix copié avant celui du produit
  }
  /** Origine d'un prix : une copie faite au scan (mergePrices) garde dans sa clé « c:produit:clé » celle du prix copié. */
  const priceRoot = p => String(p.key || "").startsWith("c:") ? p.key : `c:${p.itemId}:${p.key || "old:" + p.day}`;
  /** 2.9.20, comme Repo.mergePrices : l'historique de l'ancien nom est copié sur le produit scanné ; rien ne change ailleurs, rien en double. */
  function mergePrices(listId, itemId, old) {
    const x = itemNow(listId, itemId); if (!x) return;
    const have = new Set(priceHistory(x.name).map(priceRoot));
    for (const p of old) { const k = priceRoot(p); if (!have.has(k)) { have.add(k); LU.setPrice(listId, itemId, k, p.cents, p.day, p.store, p.unit); } }
  }
  /** Un prix corrigé ou supprimé : ses copies ne doivent pas faire réapparaître l'ancien. */
  function dropPriceCopies(p) {
    const k = priceRoot(p);
    for (const st of lists()) for (const c of st.prices || []) if (c.key === k && !(st.id === p.listId && c.item === p.itemId)) LU.setPrice(st.id, c.item, k, -1);
  }
  // 2.8.1 : un prix de l'historique se corrige ou se supprime ; une ancienne ligne « Prix au … » devient une op price
  const itemNow = (listId, itemId) => { const L = S().lists[listId]; return L ? LU.state(L).items.find(i => i.id === itemId) : null; };
  const oldPriceLines = b => String(b || "").split("\n").filter(l => OLDP.test(l)).join("\n");
  function dropOldPriceLine(p) {
    const x = itemNow(p.listId, p.itemId); if (!x) return;
    const b = String(x.brand || "").split("\n").filter(l => l.trim() !== p.line.trim()).join("\n").trim();
    if (b !== x.brand) LU.editItem(p.listId, p.itemId, { name: x.name, qty: x.qty, unit: x.unit, brand: b });
  }
  /** 2.8.2 : même clé → le prix, le jour et le magasin sont remplacés. */
  function editPrice(p, cents, day = p.day, store = p.store, unit = p.unit) {
    dropPriceCopies(p);
    if (p.key) LU.setPrice(p.listId, p.itemId, p.key, cents, day, store, unit);
    else { dropOldPriceLine(p); LU.setPrice(p.listId, p.itemId, "old:" + p.day, cents, day, store, unit); }
  }
  const deletePrice = p => { dropPriceCopies(p); if (p.key) LU.setPrice(p.listId, p.itemId, p.key, -1); else dropOldPriceLine(p); };
  const money = c => { const a = Math.abs(c), s = lang() === "en" ? `$${Math.floor(a / 100)}.${String(a % 100).padStart(2, "0")}` : `${Math.floor(a / 100)},${String(a % 100).padStart(2, "0")} €`; return (c < 0 ? "−" : "") + s; };
  /** 3.1.0 : « 2,40 € la pièce », « 2,40 € le paquet » (packed), « 2,49 € le kilo » ; ancien prix dont on ne sait pas ce qu'il vaut : le prix seul. */
  const priceOf = (c, u, packed) => money(c) + ({ piece: " " + tr(packed ? "le paquet" : "la pièce"), kg: " " + tr("le kilo"), l: " " + tr("le litre") }[u] || "");
  const priceShort = (c, u) => money(c) + ({ kg: "/kg", l: "/L" }[u] || "");
  /** Prix d'un paquet, d'un kilo ou d'un litre de chaque produit (id → centimes), comme Repo.unitPrices : jamais un prix dans une autre unité. */
  function unitPrices(rows) {
    const last = new Map(), out = new Map();
    for (const x of rows) {
      const k = x.unit + "|" + normalize(x.name);
      if (!last.has(k)) { const h = priceHistory(x.name).filter(p => p.unit === x.unit); last.set(k, h.length ? h[h.length - 1].cents : null); }
      if (last.get(k) != null) out.set(x.id, last.get(k));
    }
    return out;
  }
  const UNITS = [["piece", "Pièces"], ["kg", "Kg"], ["l", "L"]];
  const dayTxt = t => { const d = new Date(t), dd = String(d.getUTCDate()).padStart(2, "0"), mm = String(d.getUTCMonth() + 1).padStart(2, "0"); return lang() === "en" ? `${mm}/${dd}/${d.getUTCFullYear()}` : `${dd}/${mm}/${d.getUTCFullYear()}`; };
  /** 2.8.0 : fiche déjà remplie pour ce code-barres (la plus récente), sans Internet. */
  function recallByCode(code) {
    if (!code) return null;
    const x = lists().filter(l => !l.isTodo && !l.isNote).flatMap(l => l.items).filter(i => i.code === code).sort((a, b) => b.addedAt - a.addedAt)[0];
    if (x) return { code, name: x.name, brand: x.brand, qty: x.qty, unit: x.unit, pack: x.pack, source: "fiche", ray: x.ray };
    const p = lists().map(l => l.products[code]).find(Boolean);
    return p ? Object.assign({}, p, { source: "déjà scanné" }) : null;
  }
  /** Prix : ajout à la main (2.8.1, [p] absent) ou correction (2.8.2) : prix, magasin (celui de la liste par défaut), date (aujourd'hui par défaut). */
  function addPriceDialog(ctx, onDone, p, unit0, packed) {
    let unit = (p && p.unit) || unit0 || "piece";
    const t = new Date(), today = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate());
    const v0 = p ? money(p.cents).replace(/[^\d,.]/g, "") : "";
    const d = overlay(`<h2>${p ? "Modifier le prix" : "Ajouter un prix"}</h2><label>Prix (€)<input type="text" id="pp" inputmode="decimal" maxlength="8" value="${esc(v0)}"></label><div class="chips punit">${[["piece", packed ? "Le paquet" : "La pièce"], ["kg", "Le kilo"], ["l", "Le litre"]].map(([u, l]) => `<button data-pu="${u}" class="${u === unit ? "on" : ""}">${l}</button>`).join("")}</div>${storeField(p ? p.store : ctx.store)}
      <label>Date<input type="date" id="pd" value="${isoDay(p ? p.day : today)}"></label>
      <div class="acts"><button class="btn-line" data-x="no">Annuler</button><button class="btn-grad" data-x="ok">Enregistrer</button></div>`);
    storeHint(d);
    const i = d.querySelector("#pp"); i.focus();
    const go = () => {
      const c = Math.round(parseFloat(i.value.replace(",", ".")) * 100); if (!(c >= 0)) return i.focus();
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d.querySelector("#pd").value), day = m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : (p ? p.day : today);
      const store = d.querySelector("#store").value;
      if (p) editPrice(p, c, day, store.trim(), unit); else LU.setPrice(ctx.listId, ctx.itemId, "m:" + Math.random().toString(36).slice(2, 10), c, day, store, unit);
      d.close(); onDone(unit);
    };
    d.addEventListener("click", e => { const u = e.target.closest("[data-pu]"); if (u) { unit = u.dataset.pu; d.querySelectorAll("[data-pu]").forEach(y => y.classList.toggle("on", y === u)); } const b = e.target.closest("[data-x]"); if (!b) return; if (b.dataset.x === "ok") go(); else d.close(); });
    i.addEventListener("keydown", e => { if (e.key === "Enter") go(); if (e.key === "Escape") d.close(); });
  }
  /** Graduations rondes (en centimes) de la courbe, comme data/PriceScale.kt. */
  function priceTicks(lo, hi) {
    const a = lo === hi ? Math.max(0, lo - 10) : lo, b = lo === hi ? hi + 10 : hi;
    for (let ten = 1; ; ten *= 10) for (const m of [1, 2, 5]) {
      const step = m * ten, first = Math.floor(a / step), last = Math.ceil(b / step);
      if (last - first <= 5) return Array.from({ length: last - first + 1 }, (_, i) => (first + i) * step);
    }
  }
  function priceChart(name, onChange, ctx, unit, packed) {
    // 3.1.0 : une courbe par unité, jamais un prix au kilo et un prix au paquet sur la même
    let pts, sel, units, want = unit || "piece", shown;
    const load = () => {
      const h = priceHistory(name), rank = u => { const i = UNITS.findIndex(x => x[0] === u); return i < 0 ? 9 : i; };
      units = [...new Set(h.map(p => p.unit))].sort((a, b) => rank(a) - rank(b));
      shown = units.includes(want) ? want : units[0]; pts = h.filter(p => p.unit === shown);
    };
    load(); sel = pts.length - 1;
    const d = overlay(`<div class="dh"><h2>Derniers prix<small style="display:block;font-size:13px;color:#5d6680;font-weight:400">${esc(name)}</small></h2><button class="icon-del" data-x="x" aria-label="Fermer" title="Fermer">${ic("x", "#4a5370", 24)}</button></div><div id="pc-body"></div>`, "prices");
    const draw = () => {
      const add = (ctx ? `<button class="btn-line addp" data-x="padd">${ic("plus", BLUE, 22)}Ajouter un prix</button>` : "") + (units.length > 1 ? `<div class="chips punit">${units.map(u => `<button data-un="${u}" class="${u === shown ? "on" : ""}">${(UNITS.find(x => x[0] === u) || [0, "Autres"])[1]}</button>`).join("")}</div>` : "");
      if (!pts.length) { d.querySelector("#pc-body").innerHTML = add + `<div class="muted">Aucun prix relevé.</div>`; return; }
      // 2.9.17 : barres horizontales à des prix ronds, étiquettes sur le plus haut (rouge) et le plus bas (vert)
      const lo = Math.min(...pts.map(p => p.cents)), hi = Math.max(...pts.map(p => p.cents)), W = 520, H = 250, ticks = priceTicks(lo, hi);
      const L = 14 + 7.5 * Math.max(...ticks.map(c => money(c).length)), t0 = ticks[0], t1 = ticks[ticks.length - 1];
      const py = c => H - 38 - (c - t0) / (t1 - t0) * (H - 76);
      const xy = i => [pts.length === 1 ? (L + W) / 2 : L + 12 + (W - L - 34) * i / (pts.length - 1), py(pts[i].cents)];
      const grid = ticks.map(c => `<line x1="${L}" y1="${py(c)}" x2="${W - 10}" y2="${py(c)}"/><text x="${L - 8}" y="${py(c) + 4.5}" text-anchor="end">${money(c)}</text>`).join("");
      const tag = (c, col, above) => {
        const [px, y] = xy(pts.map(p => p.cents).lastIndexOf(c)), w = 16 + 8.2 * money(c).length, x = Math.max(L, Math.min(W - 6 - w, px - w / 2)), ty = above ? y - 32 : y + 11;
        return `<g class="ptag"><rect x="${x}" y="${ty}" width="${w}" height="21" rx="6" fill="${col}"/><text x="${x + w / 2}" y="${ty + 15.5}" text-anchor="middle">${money(c)}</text></g>`;
      };
      const tags = hi === lo ? tag(hi, BLUE, true) : tag(hi, "#b42318", true) + tag(lo, "#1e8035", false);
      const path = pts.map((p, i) => (i ? "L" : "M") + xy(i).join(",")).join(" ");
      const p = pts[sel];
      d.querySelector("#pc-body").innerHTML = add + `<svg viewBox="0 0 ${W} ${H}" class="pchart">${grid}<path d="${path}"/>${pts.map((_, i) => `<circle data-pt="${i}" cx="${xy(i)[0]}" cy="${xy(i)[1]}" r="${i === sel ? 8 : 6}" class="${i === sel ? "on" : ""}"/>`).join("")}${tags}</svg>
        <div class="pcsel"><div style="flex:1;display:flex;flex-direction:column"><b>${priceOf(p.cents, p.unit, packed)}</b><span>${esc([dayTxt(p.day), p.store].filter(Boolean).join(" · "))}</span><small>${esc(p.list)}</small></div><button class="icon-del" data-x="pedit" aria-label="Modifier" title="Modifier">${ic("edit", BLUE, 22)}</button><button class="icon-del" data-x="pdel" aria-label="Supprimer ce prix" title="Supprimer ce prix">${ic("del", "#b42318", 22)}</button></div>
        <div class="pclist">${pts.map((q, i) => [q, i]).reverse().map(([q, i]) => `<button data-pt="${i}" class="${i === sel ? "on" : ""}"><span>${dayTxt(q.day)}</span><span>${esc(q.store)}</span><b>${priceShort(q.cents, q.unit)}</b></button>`).join("")}</div>
        <div class="muted">Les prix se relèvent avec « Reconnaître les produits » sur la photo d’un ticket, ou s’ajoutent à la main. Touchez un point pour le corriger ou le supprimer.</div>`;
    };
    draw();
    const reload = u => { if (u) want = u; load(); sel = Math.min(sel, pts.length - 1); draw(); if (onChange) onChange(); };
    d.addEventListener("click", e => {
      const t = e.target.closest("[data-pt]"); if (t) { sel = +t.dataset.pt; draw(); }
      const un = e.target.closest("[data-un]"); if (un) { want = un.dataset.un; load(); sel = pts.length - 1; draw(); }
      if (e.target.closest("[data-x='x']")) d.close();
      if (e.target.closest("[data-x='padd']")) return addPriceDialog(ctx, u => { want = u; load(); sel = pts.length - 1; draw(); if (onChange) onChange(); }, null, unit, packed);
      const p = pts[sel]; if (!p) return;
      if (e.target.closest("[data-x='pedit']")) addPriceDialog(null, reload, p, unit, packed);
      if (e.target.closest("[data-x='pdel']")) askConfirm("Supprimer ce prix ?", [priceShort(p.cents, p.unit), dayTxt(p.day), p.store].filter(Boolean).join(" · "), "Supprimer", () => { deletePrice(p); reload(); });
    });
  }
  const displayName = st => st.name === "Liste" ? (S().names[st.id] || st.name) : st.name;
  const curList = () => { const L = S().lists[ui.cur]; return L ? LU.state(L) : null; };

  function highlighted() {
    const arr = LU.arrivals, now = Date.now();
    const vals = Object.values(arr).filter(v => v > 0); if (!vals.length) return new Set();
    const last = Math.max(...vals); if (now - last > 5 * 60000) return new Set();
    return new Set(Object.keys(arr).filter(k => arr[k] > 0 && last - arr[k] < 15000));
  }

  // ------------------------------------------------------------ rendu
  function render() {
    if (dragging) { renderPending = true; return; }
    if (!S() || !S().ident) return renderLink();
    if (modal.querySelector(".dlg.chat")) refreshChat();
    // 2.9.31 : image ou document arrivé pendant qu'une note ou une fiche est ouverte
    const open = modal.querySelector(".dlg"); if (open && open.refresh) open.refresh();
    const ls = lists();
    if (!ls.some(l => l.id === ui.cur)) ui.cur = (ls.find(l => !l.isNote && !isArch(l.id)) || ls.find(l => !l.isNote) || ls[0] || {}).id || null;
    // une note s'ouvre en fiche (fenêtre) : au centre, la page Notes, sauf pour la partager
    if (!ui.notes && curList() && curList().isNote && ui.tab !== "share") ui.notes = true;
    const st = ui.notes || (ui.page && ui.page !== "lists") ? null : curList();
    const y = window.scrollY;
    // la recherche dans les notes garde le curseur malgré le rafraîchissement
    // (2.7.11 : aussi les champs de la page Messagerie, avec leur texte)
    const a = document.activeElement, keepId = a && (a.id === "nq" || (a.id || "").startsWith("mq")) ? a.id : null,
      keep = keepId ? [a.selectionStart, a.selectionEnd, a.value] : null;
    // 2.7.11 : Mes cartes et Messagerie sont des pages de l'écran principal (2.9.8 : Messagerie en haut de la colonne, 2.9.36 : Mes cartes par son bouton en haut), plus des fenêtres
    if (ui.page === "cards" && !cardsOn()) ui.page = "lists";
    const page = ui.page || "lists";
    const as0 = app.querySelector("aside"), asY = as0 ? as0.scrollTop : 0;
    app.innerHTML = `<div class="shell">${sidebar(ls, st)}<main>${page === "cards" ? `<div id="wallet" class="wpage"></div>` : page === "msg" ? msgPage(ls) : page === "arch" ? archView() : ui.trash ? thrownView(ui.trash)
      : ui.notes ? notesView(ls) : st ? mainView(st) : `<div class="empty">Aucune liste. Créez-en une avec le bouton +, ou attendez celles du téléphone.</div>`}</main></div>`;
    if (page === "cards") drawWallet();
    if (page === "msg") app.querySelectorAll(".mform input").forEach(capInput);
    if (keep) { const q = document.getElementById(keepId); if (q) { q.value = keep[2]; q.focus(); q.setSelectionRange(keep[0], keep[1]); } }
    // 2.7.4 : le haut de la page (jusqu'à « + Ajouter ») reste fixe sous la barre du titre
    const hd = app.querySelector("main header.top"); if (hd) app.querySelector("main").style.setProperty("--hh", hd.offsetHeight + "px");
    window.scrollTo(0, y);
    const as1 = app.querySelector("aside"); if (as1) as1.scrollTop = asY;
    if (st) loadThumbs(st);
  }
  function renderLink() {
    let qr = "";
    try { const q = qrcode(0, "M"); q.addData(LU.qrText()); q.make(); qr = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); } catch (e) { qr = "QR code indisponible"; }
    app.innerHTML = `<div class="link"><div class="card">
      <div class="brand"><img src="logo.png" alt="Logo ListUp">ListUp</div>
      <h1>Relier ce PC à votre téléphone</h1>
      <div class="qr" role="img" aria-label="QR code à scanner avec le téléphone">${qr}</div>
      <div class="how">Sur le téléphone : Paramètres <span class="ic">${ic("tune", BLUE, 20)}</span> › PC <span class="ic">${ic("pc", BLUE, 20)}</span></div>
      <div class="wait">En attente du téléphone…</div>
    </div></div>`;
  }

  /** Messagerie de toutes les listes : toujours tout à droite en haut, écran Listes, listes et notes (2.9.29). */
  const msgsBtn = (ls, on, tint = "#5b6276") => {
    const n = ls.reduce((a, l) => a + LU.unread(l).length, 0);
    return `<button class="icon-btn msgbtn ${on ? "on" : ""}" data-act="page" data-v="msg" title="Messagerie de toutes les listes" aria-label="Messagerie de toutes les listes"><span>${ic("msg", on ? BLUE : tint, 24)}</span>${n ? `<i class="badge">${n}</i>` : ""}</button>`;
  };
  /** 2.9.29 : étiquette de catégorie comme celle de la Corbeille : un clic l'ouvre ou la replie sur place. */
  const foldSec = (act, k, icon, title, n, open, menu) => `<div class="sec foldsec"${k ? ` data-sec="${k}"` : ""}><span class="gt" data-act="${act}" data-v="${k}" role="button" tabindex="0" aria-expanded="${open}" aria-label="${open ? "Replier" : "Déplier"} ${tr(title)}">${ic(icon, BLUE, 18)}<b>${tr(title).toUpperCase()} · ${n}</b>${ic(open ? "down" : "right", BLUE, 20)}</span>${menu}</div>`;
  const secMenu = k => `<button class="more secmore" data-act="secmenu" data-v="${k}" aria-label="Gérer la section">${ic("moreh", BLUE, 22)}</button>`;
  /** Catégories dépliées ; à l'ouverture, seulement celle choisie. */
  const openKinds = () => ui.kinds || (ui.kinds = [firstKind()]);
  const newLabel = k => ({ note: "Nouvelle note", action: "Nouvelle Action liste" })[k] || "Nouvelle Shopping list";
  /** Barre du bas de l'écran Listes (2.9.29, choix 5 A) : les types, puis + qui crée une liste du type choisi. */
  const listsBar = (fk, kinds) => `<div class="lbar">${kinds.map(([k, i, l]) => `<button class="lb ${fk === k ? "on" : ""}" data-act="order" data-v="${k}" title="${l} en premier" aria-label="${l} en premier">${ic(i, fk === k ? BLUE : "#5b6276", 22)}</button>`).join("")}
      <button class="plus" data-act="${fk === "note" ? "newnote" : "newlist"}" title="${newLabel(fk)}" aria-label="${newLabel(fk)}">+</button></div>`;

  function sidebar(ls, st) {
    const fk = firstKind(), kinds = KINDS.filter(k => kindOn(k[0])), order = [fk, ...kinds.map(k => k[0]).filter(k => k !== fk)];
    const L = lay(), all = arranged(ls), pg = ui.page || "lists";
    // haut comme l'écran Listes du téléphone : logo (2.9.12 ; il ramène à la page Listes), ListUp, Messagerie et Paramètres à droite (2.9.8)
    let html = `<aside>
      <div class="head">${pg === "lists" ? `<img src="logo.png" alt="">` : `<button class="logo-btn" data-act="page" data-v="lists" title="Accueil" aria-label="Accueil"><img src="logo.png" alt=""></button>`}<b>ListUp</b>
        ${pg === "lists" && cardsOn() ? `<button class="icon-btn setbtn" data-act="cards" title="Mes cartes" aria-label="Mes cartes">${ic("card", "#5b6276", 24)}</button>` : ""}
        ${pg === "cards" ? "" : `<button class="icon-btn setbtn" data-act="about" title="Paramètres" aria-label="Paramètres">${ic("tune", "#5b6276", 24)}</button>${msgsBtn(ls, pg === "msg")}`}</div>`; // 2.9.36 : page des cartes sans Paramètres ni Messagerie
    const lrow = l => {
      const n = LU.unread(l).length, logo = !l.isTodo && findStore(l.store);
      return `<div class="lrow ${st && l.id === st.id ? "on" : ""} ${flash.has(l.id) ? "flash" : ""}" draggable="true" data-list="${l.id}" data-act="open" data-id="${l.id}"${tintSt(listTint(l))}>
        <span class="lic ${logo ? "w" : ""}">${logo ? storeLogo(l.store, 28) : ic(KINDS.find(k => k[0] === l.kindKey)[1], BLUE, 20)}</span>
        <span class="nm"><b>${raw(displayName(l))}</b><small>${!l.isTodo && l.store ? storePill(l.store) + " " : ""}${esc(l.isTodo ? leftFor(l) : `${l.items.filter(x => x.status === "todo").length} à prendre · ${l.members.filter(m => m.active).map(m => m.name).join(", ")}`)}</small></span>
        ${n ? `<span class="dot" title="${n} message(s) non lu(s)"></span>` : ""}
        <button class="more" data-act="listmenu" data-id="${l.id}" aria-label="Gérer ${esc(displayName(l))}">${ic("more", "#5d6680", 20)}</button></div>`;
    };
    const nrow = l => { const nm = esc(displayName(l) || tr("Sans titre")); return `<div class="lrow nn ${flash.has(l.id) ? "flash" : ""}" draggable="true" data-list="${l.id}" data-act="opennote" data-id="${l.id}"${tintSt(listTint(l))}><span class="lic">${ic("note", BLUE, 20)}</span>
        <span class="nm"><b>${isLocked(l.id) ? `<span class="nlock" title="Note verrouillée">${ic("lock", BLUE, 16)}</span>` : ""}<span translate="no">${nm}</span></b><small>${esc(isLocked(l.id) ? "Note verrouillée" : noteBorn(l))}</small></span>
        <button class="more" data-act="notemenu" data-id="${l.id}" aria-label="Gérer ${nm}">${ic("more", "#5d6680", 20)}</button></div>`; };
    for (const kind of order) {
      const of = all.filter(l => l.kindKey === kind && !(kind === "shop" && isArch(l.id)));
      const K = KINDS.find(k => k[0] === kind), open = openKinds().includes(kind);
      // 2.9.30 : un seul groupe de notes : ses notes ici ; sinon une ligne par groupe, qui ouvre la page Notes sur lui
      if (kind === "note") {
        if (!of.length && fk !== "note") continue;
        html += foldSec("fold-kind", kind, K[1], K[2], of.length, open, secMenu(kind));
        if (!open) continue;
        const gs = noteGroups(of);
        if (!of.length) html += `<div class="tempty">Aucune note.</div>`;
        else if (gs.length === 1) html += of.map(nrow).join("");
        else for (const g of gs) {
          const n = of.filter(l => noteGroupOf(l.id) === g).length;
          html += `<div class="ngrp" data-grp="${esc(g)}" data-kind="note"><div class="gh ${ui.notes && ui.ngroup === g ? "on" : ""}" draggable="true" data-grpdrag="${esc(g)}"><span class="gt" data-act="notegrp" data-v="${esc(g)}" role="button" tabindex="0"><b>${raw(groupLabel(g))} · ${n}</b>${ic("right", BLUE, 20)}</span>
            <button class="more" data-act="grpmenu" data-v="${esc(g)}" data-k="note" aria-label="Gérer le groupe ${esc(groupLabel(g))}">${ic("moreh", BLUE, 22)}</button></div></div>`;
        }
        continue;
      }
      if (!of.length && kind !== fk && !(kind === "shop" && archives().length)) continue;
      html += foldSec("fold-kind", kind, K[1], K[2], of.length, open, secMenu(kind));
      if (!open) continue;
      if (!of.length) html += `<div class="tempty">Aucune liste.</div>`;
      html += of.filter(l => !groupOf(l.id)).map(lrow).join("");
      for (const g of L.groups.filter(g => of.some(l => groupOf(l.id) === g))) {
        const inside = of.filter(l => groupOf(l.id) === g), shut = L.closed.includes(g);
        html += `<div class="grp" data-grp="${esc(g)}" data-kind="${kind}"><div class="gh" draggable="true" data-grpdrag="${esc(g)}"><span class="gt" data-act="fold-grp" data-v="${esc(g)}">${ic("folder", BLUE, 18)}<b>${esc(g)} · ${inside.length}</b>${ic(shut ? "right" : "down", BLUE, 20)}</span>
          <button class="more" data-act="grpmenu" data-v="${esc(g)}" aria-label="Gérer le groupe ${esc(g)}">${ic("moreh", BLUE, 22)}</button></div>
          ${shut ? "" : `<div class="gin">${inside.map(lrow).join("")}</div>`}</div>`;
      }
    }
    // 2.8.0 : la Corbeille, 5e type, toujours tout en bas (pas de bouton de tri pour la remonter) ;
    // 2.9.28 : repliée par défaut, même étiquette et même menu ⋯ que les autres types
    const tl = trashedLists(), th = ["shop", "action"].filter(kindOn).map(k => [k, thrown(k).length]).filter(x => x[1]);
    const tn = trashCount(), tOpen = !!ui.trashOpen, tst = tintSt(LU.colOf(LU.colKey.section("trash")));
    html += foldSec("fold-trash", "", "del", "Corbeille", tn, tOpen, `<button class="more secmore" data-act="trashmenu" aria-label="Gérer la section Corbeille">${ic("moreh", BLUE, 22)}</button>`);
    if (tOpen) {
      html += th.map(([k, n]) => `<div class="lrow trow ${ui.trash === k ? "on" : ""}" data-act="thrown" data-v="${k}" role="button" tabindex="0"${tst}><span class="lic">${ic(KINDS.find(x => x[0] === k)[1], "#7a839a", 20)}</span><span class="nm"><b>${THROWN[k]}</b></span><span class="tn">${n}</span></div>`).join("");
      html += tl.map(l => `<div class="lrow trow"${tst}><span class="lic">${ic(KINDS.find(k => k[0] === l.kindKey)[1], "#7a839a", 20)}</span><span class="nm"><span class="tl">${raw(displayName(l))}</span></span>
      <button class="more" data-act="untrash" data-id="${l.id}" aria-label="Restaurer « ${esc(displayName(l))} »" title="Restaurer">${ic("undo", BLUE, 20)}</button><button class="more" data-act="purgelist" data-id="${l.id}" aria-label="Effacer « ${esc(displayName(l))} » définitivement" title="Effacer définitivement">${ic("x", "#b42318", 20)}</button></div>`).join("");
      if (!tn) html += `<div class="tempty">La corbeille est vide.</div>`;
    }
    html += `<div class="foot"><span>PC relié au téléphone de ${esc(S().ident.name)}</span><button data-act="unlink">Délier ce PC</button></div>`;
    html += listsBar(fk, kinds) + `</aside>`;
    return html;
  }
  // ---------- couleurs (2.6.8) : bord foncé + intérieur pâle, propres au téléphone et à ses PC, jamais transmises
  const hexC = c => "#" + ((Number(c) % 0x1000000) + 0x1000000).toString(16).slice(-6);
  const paleC = c => { const n = Number(c) % 0x1000000, m = v => Math.round(255 - (255 - v) * 0.16); return `rgb(${m(n >> 16 & 255)},${m(n >> 8 & 255)},${m(n & 255)})`; };
  const isWhite = c => Number(c) % 0x1000000 === 0xFFFFFF;
  // blanc (2.7.2) : fond blanc, bande gris clair
  const tintSt = c => c ? ` style="background:${paleC(c)};box-shadow:inset 6px 0 0 ${isWhite(c) ? "#D5DAE5" : hexC(c)}"` : "";
  /** Couleur claire (blanc, pastels) : texte foncé par-dessus. */
  const lightC = c => { const n = Number(c) % 0x1000000; return 0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255) > 200; };
  const itemTint = (st, x) => LU.colOf(LU.colKey.item(st.id, x.id)) || (!st.isTodo && LU.colOf(LU.colKey.cat(categoryOf(x)))) || null;
  const listTint = l => LU.colOf(LU.colKey.list(l.id)) || ((l.isNote || groupOf(l.id)) && LU.colOf(LU.colKey.group(l.isNote ? noteGroupOf(l.id) : groupOf(l.id)))) || (l.isNote ? null : LU.colOf(LU.colKey.section(l.kindKey))) || null;
  const RAINBOW = "conic-gradient(#e03131,#fab005,#2f9e44,#1c7ed6,#9c36b5,#e03131)";
  const swatch = c => c ? (isWhite(c) ? "#fff;box-shadow:inset 0 0 0 1.5px #D5DAE5" : hexC(c)) : RAINBOW;
  const colorBtn = c => `<button class="colbtn" data-x="color" aria-label="Couleur" title="Couleur"><i style="background:${swatch(c)}"></i></button>`;
  /** Palette (2.7.5) : « pas de couleur » (rond barré) et blanc = deux ronds en tête de la grille, puis 22 couleurs (46 pour les cartes, pal48) ; cb(couleur ou null). */
  function colorDialog(title, cur, cb, pal48) {
    const P = [0, LU.WHITE].concat(pal48 ? LU.PALETTE48 : LU.PALETTE);
    const d = overlay(`<div class="dh"><h2>${esc(title)}</h2><button class="icon-del" data-x="no" aria-label="Fermer">${ic("x", "#4a5370", 24)}</button></div>
      <div class="pal ${pal48 ? "p48" : ""}">${P.map(c => `<button data-c="${c}" class="${c === (cur || 0) ? "on" : ""} ${c === 0 ? "none" : c === LU.WHITE ? "white" : ""}" style="background:${c ? hexC(c) : "#fff"}" aria-label="${c === 0 ? "Pas de couleur" : c === LU.WHITE ? "Blanc" : "Couleur"}"></button>`).join("")}</div>`, "paldlg");
    d.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; d.close(); if (b.dataset.c != null) cb(Number(b.dataset.c) || null); });
  }
  // listes sorties d'un groupe : surlignées 5 minutes
  const flash = new Set();
  /** 2.9.5 : produit que je viens d'ajouter : la liste défile pour le mettre au centre, entouré quelques secondes. */
  let focusId = null;
  function focusItem(id) {
    focusId = id;
    const L = S().lists[ui.cur], x = L && LU.state(L).items.find(i => i.id === id);
    if (x) { const k = "shop|" + categoryOf(x); if (S().closed.includes(k)) { S().closed = S().closed.filter(c => c !== k); LU.save(); } }
    render();
    // la liste peut se redessiner juste après (synchro) : on recentre encore un peu plus tard
    const center = () => { if (focusId !== id) return; const el = app.querySelector(`[data-item="${id}"]`); if (el) el.scrollIntoView({ block: "center" }); };
    requestAnimationFrame(center); setTimeout(center, 300);
    setTimeout(() => { if (focusId === id) { focusId = null; render(); } }, 4000);
  }
  const flashIds = ids => { ids.forEach(id => flash.add(id)); setTimeout(() => { ids.forEach(id => flash.delete(id)); render(); }, 5 * 60000); };

  const TABS = [["share", "Partager"], ["shop", null], ["cart", null], ["later", "Reportés"], ["docs", "Joindre des documents"]];
  const tabLabel = (k, todo) => k === "shop" ? (todo ? "À faire" : "Courses") : k === "cart" ? (todo ? "Faits" : "Pris") : TABS.find(t => t[0] === k)[1];

  // Action liste (2.6.2, option B) : compteur tout en haut à droite, chiffre au-dessus du mot ; messagerie encore plus à droite
  const topCounter = (n, word) => `<span class="topcount"><b>${n}</b><small>${word}</small></span>`;

  const chatBtn = st => `<button class="icon-btn" data-act="chat" aria-label="Messages de la liste">${ic("msg", BLUE)}${LU.unread(st).length ? `<span class="badge">${LU.unread(st).length}</span>` : ""}</button>`;

  function mainView(st) {
    // note : seulement son partage ici (la note elle-même s'ouvre en fiche)
    if (st.isNote) return `<header class="top"><div class="t"><b>${raw(displayName(st))}</b><small>Partager la note</small></div><span class="grow"></span><button class="btn-line" data-act="notes">Retour aux notes</button>${isShared(st) ? chatBtn(st) : msgsBtn(lists(), false, BLUE)}</header>` + shareView(st);
    const todo = st.isTodo;
    // Action liste : pas d'onglet Reportés (reporter = changer date et priorité), les anciens reportés restent à faire ;
    // 2.9.35 : pas d'onglet des documents non plus, ils sont liés aux tâches
    if (todo && (ui.tab === "later" || ui.tab === "docs")) ui.tab = "shop";
    const counts = { shop: st.items.filter(x => x.status === "todo" || (todo && x.status === "later")).length, later: st.items.filter(x => x.status === "later").length, cart: st.items.filter(x => x.status === "cart").length };
    const cs = !todo && cardsOn() && ["shop", "later", "cart"].includes(ui.tab) ? cardsFor(st.store) : [];
    let html = `<header class="top"><div class="t"><b>${raw(displayName(st))}</b><small>${!todo && st.store ? storePill(st.store) + " " : ""}${tabLabel(ui.tab, todo)}</small></div>
      ${cs.length ? `<button class="icon-btn cardbtn ${lightC(cs[0].color) ? "lightc" : ""}" style="background:${cardColor(cs[0])}" data-act="showcard" aria-label="Carte ${esc(st.store)}">${ic("card", lightC(cs[0].color) ? "#1b1f2a" : "#fff")}</button>` : ""}
      <nav class="tabs">${TABS.filter(([k]) => !(todo && (k === "later" || k === "docs"))).map(([k]) => `<button class="${ui.tab === k ? "on" : ""}" data-act="tab" data-v="${k}" title="${tabLabel(k, todo)}" aria-label="${tabLabel(k, todo)}">${ic(k, ui.tab === k ? BLUE : "#5b6276")}${counts[k] ? `<span class="n">${counts[k]}</span>` : ""}</button>`).join("")}${todo ? `<button class="plus" data-act="add" title="Ajouter" aria-label="Ajouter">+</button>` : ""}</nav>
      ${todo && (ui.tab === "shop" || ui.tab === "cart") ? topCounter(counts[ui.tab], ui.tab === "shop" ? "à faire" : counts.cart > 1 ? "faits" : "fait") : ""}
      ${isShared(st) ? chatBtn(st) : msgsBtn(lists(), false, BLUE)}</header>`;
    if (ui.tab === "share") return html + shareView(st);
    if (ui.tab === "docs") return html + docsView(st);
    const status = ui.tab === "shop" ? "todo" : ui.tab;
    return html + (todo ? todoView(st, status) : shopView(st, status));
  }

  function buttons(x, st, status) {
    const unread = LU.unread(st).filter(u => u[1] === x.id).length;
    const some = st.questions.some(q => q.item === x.id); // 3.1.0 : aucun fond ; icône pleine s'il y a déjà des messages
    const msg = !isShared(st) ? "" : `<button class="rb msg ${some ? "some" : ""}" data-act="chatitem" data-id="${x.id}" aria-label="Messages sur ${esc(x.name)}">${ic("msg", BLUE, 24)}${unread ? `<span class="badge">${unread}</span>` : ""}</button>`;
    if (status === "todo") return msg +
      `<button class="rb later" data-act="${st.isTodo ? "postpone" : "status"}" data-id="${x.id}" data-v="later" aria-label="Reporter ${esc(x.name)}">${ic("later", "#c46a12", 24)}</button>` +
      `<button class="rb ok" data-act="status" data-id="${x.id}" data-v="cart" aria-label="${st.isTodo ? "Fait" : "Pris"} : ${esc(x.name)}">${ic("ok", "#fff", 24)}</button>`;
    return msg + `<button class="rb back" data-act="status" data-id="${x.id}" data-v="todo" aria-label="Remettre ${esc(x.name)}">${ic("back", BLUE, 24)}</button>`;
  }
  // ⚠ : produit en double, ou touché par deux personnes pendant une coupure (comme WarnButton)
  const dupsOf = (x, st) => S().ok.includes(x.id) || isUntitled(x.name) ? [] : st.items.filter(i => i.id !== x.id && !S().ok.includes(i.id) && normalize(i.name) === normalize(x.name));
  function warnBtn(x, st) {
    const c = LU.conflicts.find(c => c.itemId === x.id), d = dupsOf(x, st);
    if (!c && !d.length) return "";
    return `<button class="rb warn" data-act="warn" data-id="${x.id}" aria-label="Alerte sur ${esc(x.name)}">${ic("warn", "#c2410c", 24)}</button>`;
  }
  // dernière photo jointe au produit, en vignette (2.9.35 : pas pour une tâche, qui montre le nombre de ses pièces)
  function photoBadge(x, st) {
    if (st.isTodo) return "";
    const t = st.tickets.filter(t => t.item === x.id).pop(); if (!t) return "";
    const th = thumbs.get(t.id);
    return `<span class="pbadge" data-act="opendoc" data-id="${t.id}" data-th="${t.id}">${th ? `<img src="${th}" alt="">` : esc(ext(t))}</span>`;
  }
  function row(x, st, status, hl, extra, due, price) {
    return `<div class="row ${hl.has(x.id) ? "hl" : ""} ${x.id === focusId ? "focus" : ""}" draggable="true" data-item="${x.id}"${due != null ? ` data-due="${due}"` : ""}${tintSt(itemTint(st, x))}>
      <div class="handle" title="Glisser pour déplacer">${hl.has(x.id) ? `<span class="dot"></span>` : ""}${ic("drag", "#9aa3b5", 22)}</div>${warnBtn(x, st)}${photoBadge(x, st)}
      <div class="txt" data-act="edit" data-id="${x.id}"><b>${raw(x.name)}${x.code && !st.isTodo ? `<i class="scanned" role="img" aria-label="déjà scanné" title="déjà scanné">${bcLogo(18)}</i>` : ""}</b>${extra}</div>${price != null ? `<span class="lprice">${money(price)}</span>` : ""}${buttons(x, st, status)}</div>`;
  }
  const hourOf = t => new Date(t).toLocaleTimeString(LOC(), { hour: "2-digit", minute: "2-digit" });
  const localDay = t => new Date(t).toLocaleDateString(LOC(), { day: "2-digit", month: "2-digit" });
  const dayFmt = t => fmtUtc(t, { day: "2-digit", month: "2-digit" });
  const byName = x => x.statusBy === S().ident.name ? "vous" : x.statusBy;

  function countBar(n, label, keys, extra) {
    const closed = new Set(S().closed);
    const allClosed = keys.length && keys.every(k => closed.has(k));
    return `<div class="bar">${label ? `<span class="count">${label}</span>` : ""}
      ${keys.length ? `<button class="btn-line" data-act="foldall" data-v="${allClosed ? 0 : 1}" data-keys="${esc(JSON.stringify(keys))}">${allClosed ? "Tout déplier" : "Tout replier"}</button>` : ""}
      ${extra || ""}</div>`;
  }

  function shopView(st, status) {
    const rows = st.items.filter(x => x.status === status);
    const hl = highlighted();
    const byCat = new Map();
    for (const x of mine(st.id, rows)) { const c = categoryOf(x); if (!byCat.has(c)) byCat.set(c, []); byCat.get(c).push(x); }
    // 2.7.4 : plus jamais de catégorie vide affichée
    const cs = status === "todo" ? cats().filter(c => byCat.has(c)) : [...byCat.keys()].sort((a, b) => catIndex(a) - catIndex(b));
    const keys = cs.map(c => ui.tab + "|" + c);
    // 2.9.3 : prix de chaque ligne (comme Repo.linePrices) ; 3.1.0 : dernier prix dans l'unité de la ligne (paquet, kilo, litre) × quantité ;
    // l'estimation du ticket (2.8.3) en est la somme
    const each = unitPrices(rows), lp = new Map();
    for (const x of rows) if (each.has(x.id)) lp.set(x.id, Math.round(each.get(x.id) * Math.max(+x.qty || 0, 0)));
    const priced = [...lp.values()], n = rows.length, p = priced.length;
    const label = `<b>${n}</b> ` + (!p ? `produit${n > 1 ? "s" : ""}`
      : `produit${n > 1 ? "s" : ""} pour <b>${money(priced.reduce((a, c) => a + c, 0))}</b>` + (p < n ? ` <small class="est">(${p} article${p > 1 ? "s" : ""})</small>` : ""));
    // 2.9.5 (option B) : petit bouton « Scanner » à droite de « + Ajouter »
    let html = countBar(rows.length, label, keys, status === "todo" ? `<button class="btn-grad tall right" data-act="add">+ Ajouter</button><button class="btn-line tall scanb" data-act="scanadd">${ic("scan", BLUE, 20)}Scanner</button>` : "");
    if (!cs.length) return html + `<div class="empty">${status === "todo" ? "Rien à prendre." : status === "later" ? "Rien de reporté." : "Rien dans le caddie."}</div>`;
    const closed = new Set(S().closed);
    html += `<div class="grid">`;
    for (const c of cs) {
      const xs = byCat.get(c) || [], k = ui.tab + "|" + c, shut = closed.has(k);
      const hasNew = xs.some(x => hl.has(x.id));
      html += `<section class="cat" data-cat="${esc(c)}"><div class="ch ${shut && hasNew ? "hl" : ""}" draggable="true" data-act="fold" data-v="${esc(k)}" data-catdrag="${esc(c)}">${ic(shut ? "right" : "down", BLUE, 18)}${esc(tr(c).toUpperCase())} · ${xs.length}<button class="more catmore" data-act="catmenu" data-v="${esc(c)}" aria-label="Gérer la catégorie ${esc(c)}" title="Couleur de la catégorie">${ic("moreh", BLUE, 22)}</button></div>`;
      if (!shut) html += xs.map(x => row(x, st, status, hl, `<span>${esc(detail(x))}</span>` + (status === "todo" ? (each.has(x.id) ? `<span>${priceOf(each.get(x.id), x.unit, x.pack > 1)}</span>` : "") :
        `<span style="color:${status === "cart" ? BLUE : "#a4510b"}">${status === "cart" ? "Pris par " : "Reporté par "}${esc(byName(x))} · ${hourOf(x.statusAt)}</span>`), null, lp.get(x.id))).join("");
      html += `</section>`;
    }
    return html + `</div>`;
  }

  /** Tri choisi ; par responsable au départ. */
  const sortOf = (st, status) => ui.sort[status] || { k: "person", asc: true };
  function todoView(st, status) {
    const rows = st.items.filter(x => x.status === status || (status === "todo" && x.status === "later"));
    const hl = highlighted();
    const so = sortOf(st, status);
    const today = todayUtc();
    const m = mine(st.id, rows);
    let groups;
    if (so.k === "date") {
      const map = new Map();
      for (const x of m.slice().sort((a, b) => (a.due > 0 ? a.due : Infinity) - (b.due > 0 ? b.due : Infinity))) {
        const [o, t, sub] = dueBucket(x.due, today, status !== "cart");
        if (!map.has(t)) map.set(t, { o: o === -Infinity ? -1e18 + (sub || 0) : o, xs: [] });
        map.get(t).xs.push(x);
      }
      groups = [...map.entries()].sort((a, b) => a[1].o - b[1].o).map(([t, g]) => [t, g.xs]);
    } else if (so.k === "req") {
      const map = new Map();
      for (const x of m) { const d = (x.req || "").trim().toLowerCase(); if (!map.has(d)) map.set(d, []); map.get(d).push(x); }
      groups = [...map.entries()].sort((a, b) => (a[0] === "") - (b[0] === "") || (a[0] < b[0] ? -1 : 1)).map(([k, xs]) => [k ? xs[0].req.trim() : "Sans demandeur", xs]);
    } else if (so.k === "asked") {
      const map = new Map();
      for (const x of m.slice().sort((a, b) => askedDay(a) - askedDay(b))) { const t = askedDay(x); if (!map.has(t)) map.set(t, []); map.get(t).push(x); }
      groups = [...map.entries()].sort((a, b) => a[0] - b[0]).map(([t, xs]) => [t ? "Demandé le " + fmtUtc(t, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Sans date de demande", xs]);
    } else if (so.k === "prio") {
      groups = [3, 2, 1].map(p => [prio(p)[0], m.filter(x => Math.min(3, Math.max(1, x.prio || 2)) === p)]).filter(g => g[1].length);
    } else {
      const map = new Map();
      for (const x of m) { const d = shownName(st, x.to).toLowerCase(); if (!map.has(d)) map.set(d, []); map.get(d).push(x); }
      // « Sans responsable » en dernier
      groups = [...map.entries()].sort((a, b) => (a[0] === "") - (b[0] === "") || (a[0] < b[0] ? -1 : 1)).map(([k, xs]) => [k ? shownName(st, xs[0].to) : NO_RESP, xs]);
    }
    if (!so.asc) {
      if (so.k === "date") { const head = ["En retard", "Date passée", "Sans date"]; groups = groups.filter(g => head.includes(g[0])).concat(groups.filter(g => !head.includes(g[0])).reverse().map(([t, xs]) => [t, xs.slice().reverse()])); }
      else if (so.k === "asked") groups = groups.filter(g => g[0] === "Sans date de demande").concat(groups.filter(g => g[0] !== "Sans date de demande").reverse());
      else groups = groups.reverse();
    }
    const n = rows.length;
    // le compteur est dans la barre du haut (2.6.2) ; seuls les anciens « reportés » le gardent ici
    const label = status === "later" ? `<b>${n}</b> ${n > 1 ? "reportés" : "reporté"}` : "";
    // 2.9.31 : tris en icônes sur une ligne, comme le téléphone ; seul le tri choisi montre son nom et son sens
    const sl = [["req", "Demandeur", "ask"], ["person", "Responsable", "person"], ["asked", "Demandé le", "caladd"], ["date", "Objectif", "cal"], ["prio", "Priorité", "flag"]];
    const sorts = `<div class="sorts">${sl.map(([k, l, i]) => { const on = so.k === k; return `<button class="${on ? "on" : ""}" data-act="sort" data-v="${k}" title="Trier par ${l}" aria-label="Trier par ${l}">${ic(i, on ? "#fff" : "#5b6276", 20)}${on ? `<span>${l}${so.asc ? " ↓" : " ↑"}</span>` : ""}</button>`; }).join("")}</div>`;
    let html = countBar(n, label, [], sorts);
    if (!n) return html + `<div class="empty">${status === "todo" ? "Rien à faire." : status === "later" ? "Rien de reporté." : "Rien de fait pour l’instant."}</div>`;
    html += `<div class="grid">`;
    for (const [t, xs] of groups) {
      html += `<section class="cat"><div class="ch">${esc(tr(t).toUpperCase())} · ${xs.length}<button class="more catmore" data-act="headmenu" data-v="${esc(t)}" data-ids="${esc(JSON.stringify(xs.map(x => x.id)))}" aria-label="Gérer « ${esc(t)} »">${ic("moreh", BLUE, 22)}</button></div>`;
      html += xs.map(x => {
        const [pn, pc] = prio(x.prio);
        // 2.9.35 (Pascal) : description sur une ligne avec « … », étiquettes toujours entières ; pièces jointes : leur nombre
        const desc = MD.plain(x.brand || "").split("\n").map(l => l.trim()).filter(Boolean).join(" "), files = st.tickets.filter(t => t.item === x.id).length;
        const who = n => `<span class="pill" style="background:${nameColor(st, n)}" translate="no">${esc(shownName(st, n))}</span>`, req = (x.req || "").trim(), to = (x.to || "").trim();
        const extra = `${desc ? `<span class="d1" translate="no">${esc(desc)}</span>` : ""}<div class="pills">${req ? who(req) + `<span aria-label="demande à" style="color:#8a93a8">→</span>` : ""}${to ? who(to) : ""}<span class="pill" style="background:${pc}">${pn}</span>${files ? `<span class="nfiles" aria-label="${files} pièce${files > 1 ? "s" : ""} jointe${files > 1 ? "s" : ""}">${ic("clip", BLUE, 16)}${files}</span>` : ""}${x.due ? (status !== "cart" && x.due < today ? `<small class="late">en retard · ${dayFmt(x.due)}</small>` : `<small>avant le ${dayFmt(x.due)}</small>`) : ""}${status !== "todo" ? `<small style="color:${status === "cart" ? BLUE : "#a4510b"}">${status === "cart" ? "fait par " : "reporté par "}${esc(byName(x))} le ${localDay(x.statusAt)}</small>` : ""}</div>`;
        return row(x, st, status, hl, extra, so.k === "date" ? String(x.due || 0) : null);
      }).join("");
      html += `</section>`;
    }
    return html + `</div>`;
  }

  function bubble(kind) { return kind === "me" ? `<span class="bub me">Celui-ci</span>` : kind === "net" ? `<span class="bub net">Internet</span>` : `<span class="bub off">Hors ligne</span>`; }
  function shareView(st) {
    const id = S().ident, active = st.members.filter(m => m.active);
    const peers = [...LU.peers.values()];
    let html = `<div class="share"><div class="sec" style="padding-left:0">PARTICIPANTS · ${active.length}</div>`;
    for (const m of active) {
      const self = m.dev === id.dev;
      const phone = LU.peers.get(m.dev);
      const pcs = peers.filter(p => p.of === m.dev && p.dev !== S().tid);
      html += `<div class="member"><div class="mh"><span class="av">${esc(m.name.charAt(0).toUpperCase())}</span><b>${esc(m.name)}${self ? ` <small style="color:#5d6680;font-weight:400">vous</small>` : ""}</b>
        ${self && active.length <= 1 ? "" : `<button class="btn-line" data-act="remove" data-id="${esc(m.dev)}" data-v="${esc(m.name)}">${self ? "Se désinscrire" : "Retirer"}</button>`}</div>
        <div class="dev"><span class="k">Téléphone</span>${bubble(phone ? "net" : "off")}${m.ver ? `<small>${esc(m.ver)}</small>` : ""}</div>
        ${self ? `<div class="dev"><span class="k">PC</span>${bubble("me")}<small>${LU.VERSION}</small></div>` : ""}
        ${pcs.map(p => `<div class="dev"><span class="k">PC</span>${bubble("net")}${p.ver ? `<small>${esc(p.ver)}</small>` : ""}</div>`).join("")}
      </div>`;
    }
    html += `<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn-grad tall" data-act="sharelist">Partager la liste</button><button class="btn-line" style="height:46px" data-act="invite">Copier le lien</button></div>`;
    const others = active.filter(m => m.dev !== id.dev);
    if (others.length && !st.isTodo) html += `<button class="btn-line wide" data-act="broadcast">Diffuser mon organisation de liste</button>`;
    // journal des connexions (tenu par ce PC), replié par défaut
    const names = new Map(st.members.map(m => [m.dev, m.name]));
    const log = S().connlog.filter(e => names.has(e.dev)).sort((a, b) => b.start - a.start);
    const fmt = t => new Date(t).toLocaleDateString(LOC(), { day: "2-digit", month: "2-digit" }) + (lang() === "en" ? " at " + new Date(t).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : " à " + new Date(t).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", "h"));
    html += `<button class="jh" data-act="journal">JOURNAL DES CONNEXIONS ${ic(ui.journal ? "down" : "right", "#8a8f99", 20)}</button>`;
    if (ui.journal) html += log.length ? log.map(e => `<div class="jrow"><div><b>${esc(names.get(e.dev) || e.name)}</b><small>${e.open ? "connecté depuis le " + fmt(e.start) : "du " + fmt(e.start) + " au " + fmt(e.end)}</small></div><span style="color:#1f9a4a">Internet</span></div>`).join("") : `<div class="jrow"><small>Aucune connexion notée pour l’instant.</small></div>`;
    return html + `</div>`;
  }

  const thumbs = new Map();
  const isImg = t => (t.mime || "").startsWith("image/");
  const isPdf = t => (t.mime || "") === "application/pdf" || /\.pdf$/i.test(t.file || "");
  const ext = t => { const m = /\.([A-Za-z0-9]{1,5})$/.exec(t.file || ""); return m ? m[1].toUpperCase() : isImg(t) ? "IMG" : "DOC"; };
  function docsView(st) {
    // Shopping list : lire le ticket de caisse pour compléter les produits pris (2.7.4)
    const rb = !st.isTodo && !st.isNote ? `<button class="btn-line" data-act="receipt" ${st.tickets.some(t => isImg(t) || isPdf(t)) ? "" : "disabled"}>${ic("docscan", BLUE, 20)} ${ui.reading ? "Lecture du ticket…" : "Reconnaître les produits"}</button>${st.tickets.some(t => st.matches[t.id]) ? ` <button class="btn-line" data-act="rematch">${ic("link", BLUE, 20)} Rééditer les correspondances</button>` : ""}` : "";
    let html = `<div class="drop" id="drop">Glissez des photos ou des documents ici, ou <button class="btn-line" data-act="pick">Joindre un fichier</button> ${rb}<input type="file" id="file" multiple hidden></div>`;
    if (!st.tickets.length) return html + `<div class="empty">Aucun document pour l’instant.</div>`;
    html += `<div class="docs">${st.tickets.slice().reverse().map(t => {
      const it = t.item ? st.items.find(x => x.id === t.item) : null;
      const th = thumbs.get(t.id);
      // 2.7.5 : petite croix en haut à droite pour supprimer (avec confirmation)
      return `<div class="doc" data-act="opendoc" data-id="${t.id}"><button class="docx" data-act="deldoc" data-id="${t.id}" aria-label="Supprimer" title="Supprimer">${ic("x", "#fff", 16)}</button><div class="th" data-th="${t.id}">${th ? `<img src="${th}" alt="">` : esc(ext(t))}</div>
        <div class="cap">${esc(it ? it.name : t.file || "Document")}<small>${esc(t.who)} · ${new Date(t.at).toLocaleDateString(LOC())}</small></div></div>`;
    }).join("")}</div>`;
    return html;
  }
  async function loadThumbs(st) {
    for (const t of st.tickets) {
      if (!isImg(t) || thumbs.has(t.id)) continue;
      thumbs.set(t.id, "");
      const b = await LU.ticketFile(st.id, t);
      if (b) { thumbs.set(t.id, URL.createObjectURL(b)); const el = document.querySelector(`[data-th="${t.id}"]`); if (el) el.innerHTML = `<img src="${thumbs.get(t.id)}" alt="">`; }
      else thumbs.delete(t.id);
    }
  }

  // ------------------------------------------------------------ fenêtres
  function close() { modal.innerHTML = ""; }
  function dialog(html) { modal.innerHTML = `<div class="veil" data-veil="1"><div class="dlg" role="dialog" aria-modal="true">${html}</div></div>`; const f = modal.querySelector("input,textarea"); if (f) f.focus(); return topActs(modal.querySelector(".dlg")); }
  /**
   * 2.7.5 (choix B) : la croix « Annuler / Fermer » va tout à gauche du haut de la fenêtre,
   * la validation devient une coche verte tout à droite ; plus de ligne de boutons en bas.
   * Les confirmations (askConfirm, classe keepacts) gardent leurs deux boutons.
   */
  function topActs(dlg) {
    if (!dlg || dlg.classList.contains("keepacts")) return dlg;
    const kids = [...dlg.children];
    let head = kids.find(e => e.classList.contains("dh"));
    const acts = kids.find(e => e.classList.contains("acts"));
    const ok = acts && acts.querySelector('[data-x="ok"]');
    const no = acts && acts.querySelector('[data-x="cancel"],[data-x="no"]');
    if (!head && !ok) return dlg;
    if (!head) {
      const h2 = kids.find(e => e.tagName === "H2");
      head = document.createElement("div"); head.className = "dh";
      dlg.insertBefore(head, dlg.firstChild); if (h2) head.appendChild(h2);
    }
    let x = [...head.querySelectorAll(".icon-del")].find(b => /^(Fermer|Annuler)$/.test(b.getAttribute("aria-label") || ""));
    if (!x && ok) {
      x = document.createElement("button"); x.className = "icon-del"; x.dataset.x = no ? no.dataset.x : "cancel";
      x.setAttribute("aria-label", "Annuler"); x.title = "Annuler"; x.innerHTML = ic("x", "#4a5370", 24);
    }
    if (x) head.insertBefore(x, head.firstChild);
    const h2 = head.querySelector("h2"); if (h2) h2.style.flex = "1";
    if (ok) {
      const label = ok.textContent.trim() || "Valider";
      ok.className = "okchk" + (ok.classList.contains("btn-red") ? " red" : "");
      ok.innerHTML = ic("check", ok.classList.contains("red") ? "#b42318" : OKGREEN, 32); ok.setAttribute("aria-label", label); ok.title = label;
      head.appendChild(ok);
      if (no) no.remove();
      if (!acts.querySelector("button,input,select,a")) acts.remove();
    }
    return dlg;
  }
  modal.addEventListener("mousedown", e => { if (e.target.dataset && e.target.dataset.veil) close(); });
  // 2.7.7 : œil / œil barré pour afficher ou cacher le code d'une note verrouillée
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-eye]"); if (!b) return;
    // 2.8.0 : un seul œil pour le code et sa confirmation (data-eye="c1,c2")
    const i = b.parentElement.querySelector("input"); const show = i.type === "password";
    const all = b.dataset.eye.includes(",") ? b.dataset.eye.split(",").map(id => document.getElementById(id)).filter(Boolean) : [i];
    all.forEach(y => y.type = show ? "text" : "password"); b.innerHTML = ic(show ? "eyeoff" : "eye", BLUE, 22);
    b.setAttribute("aria-label", show ? "Cacher le code" : "Afficher le code"); b.title = b.getAttribute("aria-label"); i.focus();
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { close(); closeMenu(); } });
  // page plein écran pour écrire une Description (2.6.3) ; la coche verte (ou Échap) ferme et garde le texte
  /** Description en grand (2.8.5) : même éditeur que les notes (barre de mise en forme, ↶ ↷, Tab = sous-puce). */
  function descEditor(title, value, onClose) {
    const w = document.createElement("div"); w.className = "descfull";
    w.innerHTML = `<div class="descpanel notedlg" role="dialog" aria-modal="true"><div class="dh"><h2></h2><button class="icon-del undo" data-x="undo" aria-label="Retour arrière" title="Retour arrière (Ctrl+Z)" disabled>${ic("undo", BLUE, 24)}</button><button class="icon-del undo" data-x="redo" aria-label="Retour avant" title="Retour avant (Ctrl+Y)" disabled>${ic("redo", BLUE, 24)}</button><button class="icon-del okg" data-x="close" aria-label="Fermer" title="Fermer">${ic("check", OKGREEN, 32)}</button></div><div class="ntext" spellcheck="true" data-ph="Écrire la description…"></div></div>`;
    w.querySelector("h2").textContent = title;
    const ed = noteEditor(w.querySelector(".ntext"), value);
    w.querySelector(".dh").insertAdjacentElement("afterend", ed.bar);
    ed.onHist((u, r) => { w.querySelector('[data-x="undo"]').disabled = !u; w.querySelector('[data-x="redo"]').disabled = !r; });
    const done = () => { onClose(ed.value()); w.remove(); };
    w.addEventListener("click", e => { const b = e.target.closest("[data-x]"); if (!b) return; if (b.dataset.x === "close") done(); else if (b.dataset.x === "undo") ed.undo(); else if (b.dataset.x === "redo") ed.redo(); });
    w.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); done(); } });
    document.body.appendChild(w); const n = ed.value().length; ed.select(n, n);
  }
  const capInput = el => el.addEventListener("input", () => { if (el.value && el.value[0] !== el.value[0].toUpperCase()) { const p = el.selectionStart; el.value = cap(el.value); el.setSelectionRange(p, p); } });

  // ------------------------------------------------------------ Notes (2.6.4), comme le téléphone
  const fold = t => normalize(String(t || ""));
  // note verrouillée (2.7.4) : on ne cherche que dans son titre
  const noteHit = (l, q) => !q || fold(displayName(l)).includes(fold(q)) || (!isLocked(l.id) && fold(l.text).includes(fold(q)));
  // minuscules sans accents, caractère pour caractère (même longueur : sert à surligner et à repérer les occurrences)
  const fold1 = t => String(t || "").split("").map(c => c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")[0] || c).join("");
  // le mot cherché surligné ; celui de la position cur (occurrence en cours, 2.6.7) en orange vif
  function marked(t, q, cur = -1) {
    t = String(t || ""); q = String(q || "").trim(); if (!q) return esc(t);
    const f = fold1(q), all = fold1(t);
    let o = "", i = 0, k; while ((k = all.indexOf(f, i)) >= 0) { o += esc(t.slice(i, k)) + `<mark${k === cur ? ' class="cur"' : ""}>` + esc(t.slice(k, k + f.length)) + "</mark>"; i = k + f.length; }
    return o + esc(t.slice(i));
  }
  /** Positions du mot cherché dans un texte. */
  function hitsIn(t, q) { const f = fold1(String(q || "").trim()), all = fold1(t), r = []; if (!f) return r; let i = all.indexOf(f); while (i >= 0) { r.push(i); i = all.indexOf(f, i + f.length); } return r; }
  /** Occurrences dans une note : celles du titre, puis celles du texte. */
  const occurrences = (l, q) => [...hitsIn(displayName(l), q).map(at => ({ note: l.id, title: true, at })), ...(isLocked(l.id) ? [] : hitsIn(l.text, q).map(at => ({ note: l.id, title: false, at })))];
  /** Texte à partir d'un peu avant la position k si elle est loin du début, avec le décalage. */
  function aroundAt(t, k) { t = String(t || ""); if (k <= 70) return [t, 0]; const sp = t.lastIndexOf(" ", k - 30), st = Math.max(0, sp < 0 ? k - 30 : sp + 1); return ["…" + t.slice(st), st - 1]; }
  function around(t, q) { t = String(t || ""); if (!q) return t; const k = fold(t).indexOf(fold(q)); if (k <= 70) return t; const sp = t.lastIndexOf(" ", k - 30); return "…" + t.slice(sp < 0 ? k - 30 : sp + 1); }
  const noteBorn = l => l.createdAt ? `Créée le ${new Intl.DateTimeFormat(LOC(), { day: "numeric", month: "long", year: "numeric" }).format(new Date(l.createdAt))}${l.createdBy ? " par " + l.createdBy : ""}` : "";
  function noteCard(l, q, cur) {
    const nm = displayName(l) || "Sans titre";
    // texte montré autour de l'occurrence en cours, sinon autour de la première
    const [ex, sh] = cur && !cur.title ? aroundAt(l.text, cur.at) : [around(l.text, q), null], exCur = sh === null || !cur ? -1 : cur.at - sh;
    const tCur = cur && cur.title ? cur.at : -1, cc = cur ? " cur" : "";
    // note verrouillée (2.7.4) : cadenas devant le titre, texte caché
    const lk = isLocked(l.id), pad = lk ? `<span class="nlock" title="Note verrouillée">${ic("lock", BLUE, 16)}</span>` : "";
    if (!ui.noteCards) return `<div class="ncard thin${cc} ${flash.has(l.id) ? "flash" : ""}" draggable="true" data-list="${l.id}"${tintSt(listTint(l))}><div class="handle">${ic("drag", "#9aa3b5", 22)}</div>
      <div class="ntx" data-act="opennote" data-id="${l.id}"><b>${pad}<span translate="no">${marked(nm, q, tCur)}</span></b>${!lk && q && !fold(nm).includes(fold(q)) ? `<small>${marked(MD.plain(ex.split("\n")[0]).slice(0, 80), q, -1)}</small>` : ""}</div>
      <button class="more" data-act="notemenu" data-id="${l.id}" aria-label="Gérer ${esc(nm)}">${ic("more", "#5d6680", 20)}</button></div>`;
    return `<div class="ncard${cc} ${flash.has(l.id) ? "flash" : ""}" draggable="true" data-list="${l.id}"${tintSt(listTint(l))}><div class="handle">${ic("drag", "#9aa3b5", 22)}</div>
      <div class="ntx" data-act="opennote" data-id="${l.id}"><b>${pad}<span translate="no">${marked(nm, q, tCur)}</span></b><small>${esc(noteBorn(l))}</small><span>${lk ? "Note verrouillée" : mdHtml(ex, q, exCur)}</span></div>
      <button class="more" data-act="notemenu" data-id="${l.id}" aria-label="Gérer ${esc(nm)}">${ic("more", "#5d6680", 20)}</button></div>`;
  }
  function notesBody(ls) {
    const q = (ui.nq || "").trim();
    const all = arranged(ls).filter(l => l.isNote);
    const of = all.filter(l => noteHit(l, q));
    // 2.9.30 : le groupe touché en haut, puis les autres dans leur ordre ; un seul groupe : pas d'étiquette
    const gs = noteGroups(all).sort((a, b) => (b === ui.ntop) - (a === ui.ntop)), flat = gs.length === 1;
    const shown = gs.flatMap(g => of.filter(l => noteGroupOf(l.id) === g));
    const occs = q ? shown.flatMap(l => occurrences(l, q)) : [];
    ui.occN = occs.length; ui.occ = occs.length ? Math.min(ui.occ || 0, occs.length - 1) : 0;
    const cur = occs[ui.occ];
    const inN = new Set(occs.map(o => o.note)).size;
    // 2.9.29 : la barre des occurrences est en bas, juste au-dessus de la recherche
    ui.occHtml = occs.length ? `<div class="occbar"><span><b>${ui.occ + 1}</b> / ${occs.length} · dans ${inN} note${inN > 1 ? "s" : ""}</span><button data-act="occ" data-v="-1" aria-label="Occurrence précédente" title="Précédente (Maj + Entrée)">${ic("up", BLUE, 22)}</button><button data-act="occ" data-v="1" aria-label="Occurrence suivante" title="Suivante (Entrée)">${ic("down", BLUE, 22)}</button></div>` : "";
    let html = q && !occs.length ? `<div class="found">Aucune note ne contient « ${esc(q)} »</div>` : "";
    const grid = a => a.length ? `<div class="ngrid ${ui.noteCards ? "" : "thin"}">${a.map(l => noteCard(l, q, cur && cur.note === l.id ? cur : null)).join("")}</div>` : "";
    if (flat) html += grid(shown);
    else for (const g of gs) {
      const inside = of.filter(l => noteGroupOf(l.id) === g), shut = !q && !!ui.nopen && !ui.nopen.includes(g);
      if (q && !inside.length) continue;
      html += `<div class="grp ncat" data-grp="${esc(g)}" data-kind="note"><div class="gh" ${q ? "" : `draggable="true" data-grpdrag="${esc(g)}"`}><span class="gt" data-act="fold-ngrp" data-v="${esc(g)}"><b translate="no">${esc(groupLabel(g))} · ${inside.length}</b>${ic(shut ? "right" : "down", BLUE, 20)}</span>
        <button class="more" data-act="grpmenu" data-v="${esc(g)}" data-k="note" aria-label="Gérer le groupe ${esc(groupLabel(g))}">${ic("moreh", BLUE, 22)}</button></div>${shut ? "" : `<div class="gin">${grid(inside)}</div>`}</div>`;
    }
    if (!of.length && !q) html += `<div class="empty">Aucune note. Touchez + pour en créer une.</div>`;
    return html;
  }
  function notesView(ls) {
    const body = notesBody(ls);
    // 2.9.29 : plus de tris ; recherche, choix de vue et + dans une barre en bas
    return `<header class="top"><div class="t"><b>Notes</b><small>Toutes les notes</small></div><span class="grow"></span>${msgsBtn(ls, false, BLUE)}</header>
      <div id="notesbody">${body}</div>
      <div class="nfoot"><div id="occ">${ui.occHtml}</div><div class="lbar"><label class="nsearch">${ic("search", BLUE, 22)}<input id="nq" type="search" placeholder="Chercher" value="${esc(ui.nq || "")}" autocomplete="off">${ui.nq ? `<button class="icon-del" data-act="nqclear" aria-label="Effacer la recherche">${ic("x", "#4a5370", 22)}</button>` : ""}</label>
        <div class="seg nview">${[["cards", "vcards", "Notes en cartes"], ["lines", "vlines", "Titres seuls"]].map(([k, i, t]) => `<button class="${(k === "cards") === !!ui.noteCards ? "on" : ""}" data-act="noteview" data-v="${k}" title="${t}" aria-label="${t}">${ic(i, (k === "cards") === !!ui.noteCards ? "#fff" : BLUE, 22)}</button>`).join("")}</div><button class="plus" data-act="newnote" title="Nouvelle note" aria-label="Nouvelle note">+</button></div></div>`;
  }
  /**
   * Champ Description (2.8.5) : aperçu mis en forme comme les notes, un clic l'ouvre en grand dans l'éditeur des notes ;
   * double flèche en bas à droite. Le texte (Markdown léger) est gardé dans un champ caché #id (lu par .value).
   */
  const descField = (id, label, value) => `<div class="fld"><span class="flab">${label}</span><span class="descwrap"><input type="hidden" id="${id}" value="${esc(value)}"><div class="descpv ntx" tabindex="0" role="button" title="Ouvrir en grand" aria-label="${label}">${mdHtml(value)}</div><span class="descopen" aria-hidden="true">${EXPAND}</span></span></div>`;
  /** Branche le champ ; rend show() qui redessine l'aperçu après un changement de .value par le code. */
  function wireDesc(d, id, titleFn, onChange) {
    const br = d.querySelector("#" + id), wrap = br.parentElement, pv = wrap.querySelector(".descpv");
    const show = () => { pv.innerHTML = mdHtml(br.value); };
    const open = () => descEditor(titleFn(), br.value, v => { br.value = cap(v); show(); if (onChange) onChange(br.value); });
    pv.addEventListener("click", open); pv.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    wrap.querySelector(".descopen").addEventListener("click", open);
    return show;
  }
  /** Description écrite dans la fiche même (2.9.32), signes cachés ; le bouton des quatre coins ouvre l'éditeur en grand. */
  function wireDescHere(d, id, titleFn, onChange) {
    const br = d.querySelector("#" + id), el = br.parentElement.querySelector(".descpv"), ed = noteEditor(el, br.value);
    ed.onText(v => { if (v !== br.value) { br.value = v; onChange(); } });
    br.parentElement.querySelector(".descopen").addEventListener("click", () => descEditor(titleFn(), br.value, v => ed.set(cap(v))));
    return () => { const n = ed.value().length; ed.select(n, n); };
  }
  /** Texte d'une note mis en forme, pour les aperçus (signes cachés, mot cherché surligné). */
  function mdHtml(t, q, cur) { return mdSpans(t, q, cur, false); }
  /**
   * HTML du texte en Markdown léger : chaque caractère d'origine reste dans le texte (textContent = texte brut),
   * les signes sont cachés (classe mk), puces et cases dessinées par CSS (data-g). Même logique que ui/NoteFormat.kt.
   */
  function mdSpans(t, q, cur, edit) {
    const P = MD.parse(t), n = t.length, cls = Array.from({ length: n }, () => []), pre = new Map();
    const add = (c, s, e) => { for (let i = Math.max(0, s); i < Math.min(n, e); i++) cls[i].push(c); };
    for (const L of P.lns) {
      if (L.kind === "h") { add("mk", L.start, L.start + 2); add("hd", L.start + 2, L.end); }
      add("ind", L.start, L.ps); // retrait des sous-puces (2.8.5) : espaces élargis
      if (L.kind === "ul") pre.set(L.ps, ["ul", L.ind ? "◦" : "•", L.len - L.ind]);
      if (L.kind === "c" || L.kind === "x") { pre.set(L.ps, [L.kind === "c" ? "ck" : "ck on", L.kind === "c" ? "☐" : "☑", L.len - L.ind]); if (L.kind === "x") add("done", L.start + L.len, L.end); }
      if (L.kind === "ol") add("num", L.ps, L.start + L.len);
    }
    for (const x of P.spans) add({ b: "b", i: "i", u: "u", s: "st", h: "hl", a: "ln" }[x.k] || "tc" + (Object.keys(MD.COLORS).indexOf(x.k[1]) + 1), x.s, x.e);
    for (const [s, e] of P.marks.concat(P.empties)) add("mk", s, e);
    // 2.8.7 : classes qh / qhc (« q » était déjà pris par les cartes de questions : gros blocs jaunes)
    if (q) hitsIn(t, q).forEach(k => add(k === cur ? "qhc" : "qh", k, k + String(q).trim().length));
    let out = "", i = 0;
    while (i < n) {
      if (pre.has(i)) { const [c, g, len] = pre.get(i); out += `<span class="pre ${c}" data-g="${g}" data-at="${i}">${esc(t.slice(i, i + len))}</span>`; i += len; continue; }
      const key = cls[i].join(" "); let j = i + 1;
      while (j < n && !pre.has(j) && cls[j].join(" ") === key) j++;
      out += key ? `<span class="${key}">${esc(t.slice(i, j))}</span>` : esc(t.slice(i, j));
      i = j;
    }
    return out + (edit && t.endsWith("\n") ? "<br>" : "");
  }
  /** Éditeur de note mis en forme : div modifiable + barre de mise en forme (2.7.9). */
  function noteEditor(el, text, q0, onImage) {
    const box = el.closest(".nscroll") || el; // 2.9.31 : dans une note, les images défilent avec le texte
    let t = text || "", q = q0 || "", undo = [], redo = [], composing = false, onHist = () => {};
    // retour arrière / retour avant (2.7.12) : boutons ↶ ↷ en haut de la note + Ctrl+Z / Ctrl+Y
    const push = () => { undo.push([t, ...getSel()]); if (undo.length > 200) undo.shift(); redo = []; lastIn = 0; onHist(); };
    const back = () => { const u = undo.pop(); if (u) { redo.push([t, ...getSel()]); t = u[0]; onNow = MD.active(t, u[1], u[2]); draw(u[1], u[2]); reveal(); } onHist(); };
    const fwd = () => { const r = redo.pop(); if (r) { undo.push([t, ...getSel()]); t = r[0]; onNow = MD.active(t, r[1], r[2]); draw(r[1], r[2]); reveal(); } onHist(); };
    // la ligne tapée reste visible, avec 2 lignes vides de marge sous elle (2.7.12)
    function reveal() {
      const sl = getSelection(); if (!sl.rangeCount || !el.contains(sl.focusNode)) return;
      const r = sl.getRangeAt(0).cloneRange(); r.collapse(false);
      let b = r.getBoundingClientRect(); if (!b.height) { const n = sl.focusNode.nodeType === 1 ? sl.focusNode : sl.focusNode.parentElement; b = n.getBoundingClientRect(); }
      const p = box.getBoundingClientRect(), lh = parseFloat(getComputedStyle(el).lineHeight) || 24;
      if (b.bottom + 2 * lh > p.bottom) box.scrollTop += b.bottom + 2 * lh - p.bottom;
      else if (b.top < p.top) box.scrollTop -= p.top - b.top;
    }
    el.contentEditable = "plaintext-only";
    if (el.contentEditable !== "plaintext-only") el.contentEditable = "true";
    const off = (node, o) => { const r = document.createRange(); r.selectNodeContents(el); try { r.setEnd(node, o); } catch { return 0; } return r.toString().length; };
    const getSel = () => { const sl = getSelection(); if (!sl.rangeCount || !el.contains(sl.anchorNode)) return [t.length, t.length]; const a = off(sl.anchorNode, sl.anchorOffset), b = off(sl.focusNode, sl.focusOffset); return [Math.min(a, b), Math.max(a, b)]; };
    const point = k => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, left = k, last = null; while ((n = w.nextNode())) { last = n; if (left <= n.length) return [n, left]; left -= n.length; } return last ? [last, last.length] : [el, 0]; };
    function select(s, e, scroll) {
      el.focus(); const r = document.createRange(), [a, ao] = point(s), [b, bo] = point(e); r.setStart(a, ao); r.setEnd(b, bo);
      const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r);
      if (scroll) { const at = r.getBoundingClientRect(), pb = box.getBoundingClientRect(); box.scrollTop += at.top - pb.top - box.clientHeight / 2; }
    }
    let onText = () => {}; // suit le texte (description écrite dans la fiche, 2.9.32)
    function draw(s, e) { el.innerHTML = mdSpans(t, q, -1, true); el.classList.toggle("empty", !t); if (s != null) select(s, e); lit(); onText(t); }
    let onNow = {}, os = 0; // [os] : curseur ou début de sélection avant la frappe
    // boutons allumés, pastille à la couleur du texte (2.9.28)
    const colNow = () => (Object.keys(onNow).find(k => k[0] === "#") || "#").slice(1);
    function lit() {
      bar.querySelectorAll("button[data-f]").forEach(b => b.classList.toggle("on", !!onNow[b.dataset.k]));
      bar.querySelector(".fdot").style.background = MD.COLORS[colNow()] || "#1b1f2a";
    }
    const refresh = () => {
      const [s, e] = getSel();
      // curseur parti ailleurs : une mise en forme en attente (« **** ») est retirée
      const f = MD.tidy(t, s, e); if (f.t !== t) { t = f.t; onNow = MD.active(t, f.s, f.e); draw(f.s, f.e); return; }
      // clic au milieu d'un signe caché : le curseur va du côté du texte mis en forme
      if (s === e) { const p = MD.snap(t, s); if (p !== s) { select(p, p); return; } }
      onNow = MD.active(t, s, e); lit(); };
    function apply(r, keep) {
      if (!keep) push();
      t = r.t; if (t && t[0] !== t[0].toUpperCase()) t = cap(t);
      const f = MD.fix(t, r.s, r.e); t = f.t;
      onNow = MD.active(t, f.s, f.e); draw(f.s, f.e); reveal();
    }
    const BTN = [["b", "fbold", "Gras (Ctrl+B)"], ["i", "fital", "Italique (Ctrl+I)"], ["col"], ["u", "funder", "Souligné (Ctrl+U)"], ["s", "fstrike", "Barré"], null,
      ["c", "fcheck", "Liste à cocher"], ["ul", "ful", "Liste à puces"], ["ol", "fol", "Liste numérotée"], ["in", "findent", "Sous-puce (Tab)"], ["out", "foutdent", "Remonter la puce (Maj+Tab)"], ["title", "ftitle", "Titre"], null,
      ["hl", "fhl", "Surligner"], ["a", "flink", "Lien"], ["clear", "fclear", "Effacer la mise en forme"]];
    const bar = document.createElement("div"); bar.className = "fwrap";
    const CNAMES = ["Noir", "Rouge", "Orange", "Vert", "Bleu", "Violet", "Rose", "Gris"];
    bar.innerHTML = `<div class="fbar">` + BTN.map(b => b && b[0] === "col" ? `<button type="button" data-col="1" title="Couleur du texte" aria-label="Couleur du texte" aria-haspopup="true"><span class="fdot"></span></button>` : b ? `<button type="button" data-f="1" data-k="${b[0]}" title="${b[2]}" aria-label="${b[2]}">${ic(b[1], BLUE, 20)}</button>` : `<i class="sep"></i>`).join("") + `<span class="kb">Ctrl+B · Ctrl+I · Ctrl+U</span></div>${onImage ? `<button type="button" class="fimg" data-img="1" title="Ajouter une image" aria-label="Ajouter une image">${ic("img", BLUE, 20)}</button>` : ""}
      <div class="fpal" role="group" aria-label="Couleur du texte" hidden>${["", ...Object.keys(MD.COLORS)].map((c, i) => `<button type="button" data-c="${c}" title="${CNAMES[i]}" aria-label="${CNAMES[i]}"><span style="background:${MD.COLORS[c] || "#1b1f2a"}"></span></button>`).join("")}</div>`;
    const pal = bar.querySelector(".fpal"), dotB = bar.querySelector("[data-col]");
    // 2.9.29 : la rangée des couleurs se referme après 3 s sans action, sauf souris dessus
    let palT = 0;
    const palWait = () => { clearTimeout(palT); if (!pal.hidden) palT = setTimeout(() => { if (pal.matches(":hover")) palWait(); else palette(false); }, 3000); };
    pal.addEventListener("mouseleave", palWait);
    function palette(show) {
      pal.hidden = !show; dotB.classList.toggle("on", show); palWait(); if (!show) return;
      pal.style.left = Math.max(4, dotB.offsetLeft - bar.firstElementChild.scrollLeft - 6) + "px";
      pal.querySelectorAll("button").forEach(b => b.classList.toggle("now", b.dataset.c === colNow()));
    }
    document.addEventListener("mousedown", e => { if (!bar.contains(e.target)) palette(false); });
    /** Met [x] à la place de la sélection, sans abîmer les signes cachés. */
    const put = (s, e, x) => { const n = t.slice(0, s) + x + t.slice(e), c = s + x.length; apply(MD.typed(t, n, s, c) || { t: n, s: c, e: c }); };
    const INL = { b: "b", i: "i", u: "u", s: "s", hl: "h" }, LIN = { c: "c", ul: "ul", ol: "ol", title: "h" };
    function act(k) {
      const [s, e] = getSel();
      if (INL[k]) apply(MD.toggleInline(t, s, e, INL[k]));
      else if (LIN[k]) apply(MD.toggleLine(t, s, e, LIN[k]));
      else if (k === "clear") apply(MD.clear(t, s, e));
      else if (k === "in" || k === "out") apply(MD.indent(t, s, e, k === "in" ? 1 : -1));
      else if (k === "a") linkDialog(s, e);
    }
    function linkDialog(s, e) {
      const L = MD.linkAt(t, s, e), label = L ? t.slice(L.s, L.e) : t.slice(s, e);
      const d = overlay(`<h2>Lien</h2><label>Texte<input type="text" id="lt" maxlength="200"></label><label>Adresse<input type="url" id="lu" placeholder="www.exemple.fr"></label>
        ${L ? `<div class="row"><a class="btn-line" id="lo" href="#" target="_blank" rel="noopener">Ouvrir</a><span class="grow"></span><button class="btn-line red" data-x="rm">Retirer le lien</button></div>` : ""}
        <div class="acts"><button class="btn-line" data-x="no">Annuler</button><button class="btn-grad" data-x="ok">Valider</button></div>`);
      d.closest(".veil").style.zIndex = "45"; // au-dessus de la Description en grand
      const lt = d.querySelector("#lt"), lu = d.querySelector("#lu"); lt.value = label; lu.value = L ? L.url : "";
      const fix = u => { u = u.trim(); return !u || /^[a-z]+:/i.test(u) ? u : "https://" + u; };
      const lo = d.querySelector("#lo"); if (lo) { lo.href = fix(lu.value); lu.addEventListener("input", () => lo.href = fix(lu.value)); }
      (L || label ? lu : lt).focus();
      const go = () => { const u = fix(lu.value); if (!u) return; d.close(); apply(MD.setLink(t, s, e, lt.value.trim(), u)); };
      d.addEventListener("click", ev => { const b = ev.target.closest("[data-x]"); if (!b) return; if (b.dataset.x === "ok") go(); else if (b.dataset.x === "rm") { d.close(); apply(MD.setLink(t, s, e, "", "")); } else { d.close(); select(s, e); } });
      d.addEventListener("keydown", ev => { if (ev.key === "Enter") { ev.preventDefault(); go(); } if (ev.key === "Escape") d.close(); });
    }
    bar.addEventListener("mousedown", e => { if (e.target.closest("button")) e.preventDefault(); });
    bar.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.img) { palette(false); onImage(); return; }
      if (b.dataset.col) { palette(pal.hidden); return; }
      palette(false);
      if (b.dataset.c !== undefined) { const [s, en] = getSel(); apply(MD.setColor(t, s, en, b.dataset.c)); } else act(b.dataset.k); });
    el.addEventListener("compositionstart", () => { composing = true; os = getSel()[0]; });
    el.addEventListener("compositionend", () => { composing = false; el.dispatchEvent(new Event("input")); });
    // frappe continue (pause < 0,8 s, sans retour à la ligne) = un seul pas de retour arrière, comme sur le téléphone
    let lastIn = 0;
    el.addEventListener("beforeinput", e => {
      if (composing) return;
      os = getSel()[0];
      const now = Date.now(), typing = e.inputType === "insertText" || e.inputType === "deleteContentBackward" || e.inputType === "deleteContentForward";
      if (!(typing && now - lastIn < 800)) push(); else { redo = []; onHist(); }
      lastIn = typing ? now : 0;
    });
    el.addEventListener("mouseup", () => lastIn = 0);
    el.addEventListener("input", () => {
      if (composing) return;
      let [s, e] = getSel(); const was = t; t = el.textContent; palette(false);
      // signes cachés touchés par la frappe ou l'effacement (2.9.28)
      if (s === e) { const x = MD.typed(was, t, os, s); if (x) { const f = MD.fix(x.t, x.s, x.e); t = f.t; s = f.s; e = f.e; } }
      if (t && t[0] !== t[0].toUpperCase()) t = cap(t);
      const r = MD.renumber(t, s, e); t = r.t; s = r.s; e = r.e;
      onNow = MD.active(t, s, e); draw(s, e); reveal();
    });
    el.addEventListener("keydown", e => {
      const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
      if (e.key === "Enter" && !e.shiftKey && !composing) { e.preventDefault(); const [s, en] = getSel(); apply(MD.enter(t, s, en)); return; }
      if (e.key === "Enter" && e.shiftKey) { e.preventDefault(); const [s, en] = getSel(); put(s, en, "\n"); return; }
      if (mod && !e.altKey && INL[k] && "biu".includes(k)) { e.preventDefault(); act(k); return; }
      // Tab / Maj+Tab : sous-puce / remonter (2.8.5)
      if (e.key === "Tab" && !mod && !e.altKey) { e.preventDefault(); act(e.shiftKey ? "out" : "in"); return; }
      // retour arrière juste après une puce, une case… : tout le préfixe part (2.7.10)
      if (e.key === "Backspace" && !mod) { const [s, en] = getSel(); if (s === en) { const r = MD.backspace(t, s); if (r) { e.preventDefault(); apply(r); } } return; }
      // flèches : un caractère visible à la fois, les signes cachés sont sautés
      if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !mod && !e.shiftKey && !e.altKey) {
        e.preventDefault(); lastIn = 0; const [s, en] = getSel(), dir = e.key === "ArrowRight" ? 1 : -1;
        const p = s !== en ? (dir > 0 ? en : s) : MD.step(t, s, dir);
        const f = MD.tidy(t, p, p); if (f.t !== t) { t = f.t; draw(f.s, f.e); } else select(p, p);
        onNow = MD.active(t, f.s, f.e); lit(); return;
      }
      if (mod && k === "z" && !e.shiftKey) { e.preventDefault(); back(); return; }
      if (mod && (k === "y" || (k === "z" && e.shiftKey))) { e.preventDefault(); fwd(); return; }
    });
    el.addEventListener("paste", e => { e.preventDefault(); const x = (e.clipboardData || window.clipboardData).getData("text/plain").replace(/\r\n?/g, "\n"); const [s, en] = getSel(); put(s, en, x); });
    // un clic sur une case la coche ou la décoche
    el.addEventListener("mousedown", e => {
      const p = e.target.closest(".pre.ck"); if (!p) return;
      e.preventDefault(); const at = off(p.firstChild || p, 0);
      const r = MD.tapCheck(t, at); if (r) apply(r);
    });
    // Ctrl+clic sur un lien : l'ouvre
    el.addEventListener("click", e => { const a = e.target.closest(".ln"); if (!a || !(e.ctrlKey || e.metaKey)) return; const at = off(a.firstChild, 0), L = MD.linkAt(t, at, at); if (L) window.open(L.url.includes(":") ? L.url : "https://" + L.url, "_blank", "noopener"); });
    document.addEventListener("selectionchange", () => { if (document.activeElement === el) refresh(); });
    draw();
    return { bar, value: () => t, set: v => { t = v; draw(); }, onText: f => { onText = f; }, select, undo: back, redo: fwd, onHist: f => { onHist = () => f(undo.length > 0, redo.length > 0); onHist(); }, setQuery: v => { q = v; const [s, e] = getSel(); draw(s, e); } };
  }
  /** Page d'écriture d'une note (2.6.6) : titre et texte modifiables directement, Valider en haut à droite ; la croix annule. id null : nouvelle note. */
  function noteDialog(id) {
    const L = id && S().lists[id], st = L ? LU.state(L) : null;
    // 2.9.30 : une nouvelle note va dans le groupe ouvert de la page Notes, sinon dans « Principales »
    const into = ui.notes && lay().groups.includes(ui.ngroup) ? ui.ngroup : null;
    const shared = st && isShared(st), nu = shared ? LU.unread(st).length : lists().reduce((a, l) => a + LU.unread(l).length, 0);
    // recherche en cours sur la page Notes : barre ▲ ▼ pour aller d'une occurrence à l'autre dans le texte (2.6.7)
    const nq = (ui.nq || "").trim(), nhits = st && nq ? hitsIn(st.text, nq) : [];
    let hi = 0;
    const d = dialog(`<div class="dh"><h2>${st ? "Note" : "Nouvelle note"}</h2><button class="icon-del undo" data-x="undo" aria-label="Retour arrière" title="Retour arrière (Ctrl+Z)" disabled>${ic("undo", BLUE, 24)}</button><button class="icon-del undo" data-x="redo" aria-label="Retour avant" title="Retour avant (Ctrl+Y)" disabled>${ic("redo", BLUE, 24)}</button><button class="icon-del okg" data-x="cancel" aria-label="Fermer la note" title="Fermer">${ic("check", OKGREEN, 32)}</button><button class="icon-del" data-x="chat" aria-label="${shared ? "Messages" : "Messagerie de toutes les listes"}" title="${shared ? "Messages" : "Messagerie de toutes les listes"}">${ic("msg", BLUE, 24)}${nu ? `<span class="badge">${nu}</span>` : ""}</button></div>
      ${nhits.length ? `<div class="occbar"><span id="nocc"></span><button data-x="oprev" aria-label="Occurrence précédente">${ic("up", BLUE, 22)}</button><button data-x="onext" aria-label="Occurrence suivante">${ic("down", BLUE, 22)}</button><button data-x="oclear" aria-label="Effacer la recherche">${ic("x", "#4a5370", 20)}</button></div>` : ""}
      <textarea id="nm" class="ntitle" rows="1" placeholder="Titre" maxlength="120" autocomplete="off">${esc(st ? displayName(st) : "")}</textarea>
      <div class="born">${esc(st ? noteBorn(st) : noteBorn({ createdAt: Date.now(), createdBy: S().ident.name }))}</div>
      <div class="nscroll"><div class="nimgs" id="nimgs"></div><div id="txt" class="ntext" spellcheck="true" data-ph="Écrire la note…"></div></div><input type="file" id="nimf" accept="image/*" multiple hidden>`);
    d.classList.add("notedlg", "notesheet");
    capInput(d.querySelector("#nm"));
    // mise en forme (2.7.9, option A) : ligne fixe sous le haut de la feuille ; le texte reste du Markdown léger
    const ed = noteEditor(d.querySelector("#txt"), st ? st.text : "", nq, () => d.querySelector("#nimf").click());
    d.querySelector(".dh").insertAdjacentElement("afterend", ed.bar);
    // ↶ ↷ en haut de la note (2.7.12, choix), grisés quand il n'y a rien à défaire / refaire
    ed.onHist((u, r) => { d.querySelector('[data-x="undo"]').disabled = !u; d.querySelector('[data-x="redo"]').disabled = !r; });
    // titre long : retour à la ligne, la zone grandit en hauteur (2.6.9) ; Entrée passe au texte
    const ti = d.querySelector("#nm"), grow = () => { ti.style.height = "auto"; ti.style.height = ti.scrollHeight + "px"; };
    ti.addEventListener("input", () => { if (ti.value.includes("\n")) { ti.value = ti.value.replace(/\n/g, ""); d.querySelector("#txt").focus(); } grow(); });
    ti.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); d.querySelector("#txt").focus(); } });
    setTimeout(grow, 0);
    setTimeout(() => { const t = d.querySelector(st ? "#nm" : "#txt"); if (!st) t.focus(); }, 200);
    const showHit = () => {
      if (!nhits.length) return;
      const k = nhits[hi];
      d.querySelector("#nocc").innerHTML = `<b>${hi + 1}</b> / ${nhits.length} · « ${esc(nq)} » dans cette note`;
      ed.select(k, k + nq.length, true);
    };
    if (nhits.length) setTimeout(showHit, 250);
    // 2.9.31 : images de la note, au-dessus du texte ; nouvelle note encore vide : elle est créée pour porter l'image
    const nowSt = () => { const L = noteId && S().lists[noteId]; return L ? LU.state(L) : null; };
    let shownImgs = "";
    async function drawImgs() {
      const s = nowSt(), ts = s ? noteImages(s) : [], xs = await Promise.all(ts.map(t => imageOf(s, t).then(r => [t, r])));
      const key = xs.map(([t, r]) => t.id + !!r).join(); if (key === shownImgs || !d.isConnected) return; shownImgs = key;
      const tall = ([, r]) => !!r && r.h > r.w;
      d.querySelector("#nimgs").innerHTML = imageRows(xs, tall).map(row => `<div class="nir ${tall(row[0]) ? "half" : ""}">${row.map(([t, r]) => `<button data-img-id="${t.id}" aria-label="Ouvrir en grand" title="Ouvrir en grand" ${r ? "" : "disabled"}>${r ? `<img src="${r.url}" alt="Image" width="${r.w}" height="${r.h}">` : "…"}</button>`).join("")}</div>`).join("");
    }
    d.refresh = drawImgs; setTimeout(drawImgs, 0);
    d.querySelector("#nimgs").addEventListener("click", e => { const b = e.target.closest("[data-img-id]"), s = nowSt(), t = b && s && s.tickets.find(t => t.id === b.dataset.imgId); if (t) imageViewer(s, t); });
    d.querySelector("#nimf").addEventListener("change", async e => {
      const fs = [...e.target.files]; e.target.value = ""; persist();
      if (!noteId) { noteId = LU.createNote("", ""); if (into && into !== MAIN) setNoteGroup(noteId, into); }
      for (const f of fs) { try { await LU.addTicket(noteId, await smallImage(f)); } catch { toast(`« ${f.name} » : image illisible.`); } }
      drawImgs();
    });
    d.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.x === "cancel") { persist(); close(); render(); }
      if (b.dataset.x === "undo") ed.undo();
      if (b.dataset.x === "redo") ed.redo();
      if (b.dataset.x === "chat") { persist(); close(); if (shared) chatDialog(st.id, null); else goPage("msg"); }
      if (b.dataset.x === "onext" || b.dataset.x === "oprev") { hi = (hi + (b.dataset.x === "onext" ? 1 : -1) + nhits.length) % nhits.length; showHit(); }
      if (b.dataset.x === "oclear") { ui.nq = ""; b.closest(".occbar").remove(); ed.setQuery(""); render(); }
      if (b.closest(".fwrap")) later();
    });
    // 2.8.6 : comme la Description, plus de coche : enregistrement au fur et à mesure et à la fermeture
    let noteId = st ? st.id : null, saved = [st ? st.name : "", st ? st.text : ""], timer = 0;
    const first = x => MD.plain(x.trim()).split("\n")[0].trim().replace(/^[•◦☐☑] /, "").slice(0, 40);
    function persist() {
      clearTimeout(timer);
      const t = d.querySelector("#nm").value.trim(), x = ed.value();
      if (t === saved[0] && x === saved[1]) return;
      if (!noteId) {
        if (!t && !x.trim()) return;
        noteId = LU.createNote(t || first(x), x);
        if (into && into !== MAIN) setNoteGroup(noteId, into);
      } else {
        // note créée par une image, sans titre : elle prend la première ligne du texte
        const n = t || (nowSt() && !nowSt().name.trim() && x.trim() ? first(x) : ""); if (n && n !== saved[0]) LU.rename(noteId, n); LU.setNoteText(noteId, x); }
      saved = [t, x];
    }
    const later = () => { clearTimeout(timer); timer = setTimeout(persist, 800); };
    d.addEventListener("input", later); d.addEventListener("keyup", later);
    // fermeture par Échap, un clic à côté ou un autre écran : rien n'est perdu
    new MutationObserver((_, obs) => { if (!d.isConnected) { obs.disconnect(); persist(); render(); } }).observe(modal, { childList: true, subtree: true });
  }

  // Action liste : « reporter » = changer la date d'objectif et la priorité (l'élément reste à faire)
  function postponeDialog(st, x) {
    if (!x) return;
    let pr = Math.min(3, Math.max(1, x.prio || 2));
    const d = dialog(`<h2>Reporter</h2><b>${raw(x.name)}</b>
      <div class="fld"><span class="flab">Date d’objectif</span><div class="dw"><input type="date" id="due" value="${isoDay(x.due)}" aria-label="Date d’objectif"><button class="clr" data-x="clr" aria-label="Effacer la date" title="Effacer la date">${ic("x", "#4a5370", 24)}</button></div></div>
      <div class="fld box"><span class="flab">Priorité</span><div class="chips" id="prio">${[3, 2, 1].map(p => `<button data-p="${p}" class="${p === pr ? "on" : ""}" style="${p === pr ? `background:${prio(p)[1]};border-color:${prio(p)[1]}` : ""}">${prio(p)[0]}</button>`).join("")}</div></div>
      <div class="acts"><span class="grow"></span><button class="btn-line" data-x="cancel">Annuler</button><button class="btn-grad" data-x="ok">Enregistrer</button></div>`);
    d.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.p) { pr = +b.dataset.p; d.querySelectorAll("#prio button").forEach(y => { const on = y === b; y.classList.toggle("on", on); y.style.background = on ? prio(+y.dataset.p)[1] : ""; y.style.borderColor = on ? prio(+y.dataset.p)[1] : ""; }); }
      if (b.dataset.x === "clr") d.querySelector("#due").value = "";
      if (b.dataset.x === "cancel") close();
      if (b.dataset.x === "ok") {
        const v = d.querySelector("#due").value, m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
        const due = m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : 0;
        if (pr !== x.prio || due !== (x.due || 0)) {
          const todo = { to: x.to || "", prio: pr, due, req: x.req || "" };
          LU.editItem(st.id, x.id, { name: x.name, brand: x.brand, qty: x.qty, unit: x.unit, todo });
        }
        if (x.status === "later") LU.setStatus(st.id, x.id, "todo");
        close(); render();
      }
    });
  }

  // propositions à la saisie (comme Repo.suggestions) : produits déjà utilisés, par nom ou description
  function suggestions(query, max = 5) {
    const q = normalize(query); if (q.length < 2) return [];
    const all = lists().flatMap(l => l.items.map(i => [i, i.statusAt || 0]).concat(Object.values(l.products).map(p => [Object.assign({ ray: "" }, p), 0]))).sort((a, b) => b[1] - a[1]).map(a => a[0]);
    const seen = new Set(), out = [];
    // 2.7.8 : un nom remplacé par celui d'un ticket n'est plus proposé (on propose le nom bien formulé)
    const [gone, now] = LUReceipt.replacedNames(lists().flatMap(l => Object.values(l.matches || {})), normalize);
    for (const x of all) {
      const n = normalize(x.name), b = normalize(x.brand || "");
      if ((gone.has(n) && !now.has(n)) || isUntitled(x.name)) continue;
      if (seen.has(n + "|" + b)) continue; seen.add(n + "|" + b);
      const r = n.startsWith(q) ? 0 : n.split(" ").some(w => w.startsWith(q)) ? 1 : b.startsWith(q) ? 2 : (n.includes(q) || b.includes(q)) ? 3 : -1;
      if (r >= 0) out.push([r, x]);
    }
    return out.sort((a, b) => a[0] - b[0]).slice(0, max).map(a => a[1]);
  }

  function itemDialog(st, x, startScan) {
    if (st.isTodo) return taskDialog(st, x);
    const isNew = !x;
    x = x || { name: "", qty: 1, unit: "piece", brand: "", pack: 1 };
    // 3.1.0 : quantité et pièces par paquet, aux roulettes (05a-blocs.js), à 1 au départ
    let unit = x.unit, qty = +x.qty > 0 ? +x.qty : 1, pack = x.pack || 1;
    const curCat = isNew ? "" : categoryOf(x);
    let col = isNew ? null : LU.colOf(LU.colKey.item(st.id, x.id));
    // 2.8.0 : enregistrement continu (plus de bouton Valider) ; la croix ferme, la corbeille jette (restaurable depuis la Corbeille)
    // 2.8.7 : fiche homogène avec le téléphone : même ordre, cadres gris avec le nom sur le cadre, fond bleu très pâle
    const d = dialog(`<div class="dh"><h2>${isNew ? "Ajouter" : "Modifier"}</h2><button class="icon-del" data-x="scan" aria-label="Scanner un code-barres" title="Scanner un code-barres">${bcLogo(26)}</button><button class="icon-del" data-x="del" aria-label="Supprimer" title="Supprimer">${ic("del", "#b42318", 24)}</button><button class="icon-del okg" data-x="cancel" aria-label="Fermer la fiche" title="Fermer">${ic("check", OKGREEN, 32)}</button></div>
      <label class="fld"><span class="flab">Produit</span><input type="text" id="nm" value="${esc(titleOf(x.name))}" maxlength="120" autocomplete="off"></label>
      ${descField("brand", "Description", withoutOldPrices(x.brand))}
      <div class="frow"><label class="fld fcat"><span class="flab">Catégorie</span><select id="cat"><option value="">${isNew ? "Automatique" : ""}</option>${cats().map(c => `<option ${c === curCat ? "selected" : ""}>${esc(c)}</option>`).join("")}<option value="+new">+ Nouvelle catégorie…</option></select></label><div class="fld" id="lastp"></div></div>
      <div class="sugg" id="sugg"></div>
        <div class="chips punit" id="unit">${UNITS.map(([u, l]) => `<button data-u="${u}">${l}</button>`).join("")}</div><div class="qwheels" id="qw"></div>
      <div class="phrow"><div class="fld box"><span class="flab">Photos et documents</span><div class="phs" id="phs"></div></div><button class="colwide" data-x="color"><i style="background:${swatch(col)}"></i>Couleur</button></div>
      `);
    d.classList.add("fiche");
    capInput(d.querySelector("#nm"));
    // 2.8.5 : Description = aperçu mis en forme ; un clic l'ouvre en grand avec l'éditeur des notes
    const showDesc = wireDesc(d, "brand", () => d.querySelector("#nm").value.trim() || "Description", v => { showSugg(v); persist(); });
    // propositions : un produit déjà utilisé remplit tous les champs
    let code = "", source = "", ray = "";
    const kept = {};
    const drawQty = () => {
      d.querySelectorAll("#unit button").forEach(y => y.classList.toggle("on", y.dataset.u === unit));
      qtyWheels(d.querySelector("#qw"), unit, qty, pack, (q, p) => { qty = q; pack = p; later(); });
    };
    // 2.8.0 : derniers prix relevés sur les tickets (clic : courbe)
    const drawLast = () => {
      const box = d.querySelector("#lastp");
      const h = priceHistory(d.querySelector("#nm").value.trim()), last = h.filter(p => p.unit === unit).pop() || h[h.length - 1];
      // 2.8.2 : toujours présent, « Aucun prix » s'il n'y en a pas ; 2.8.3 : plus de + (ajout dans la courbe)
      box.innerHTML = `<span class="flab">Derniers prix</span><button class="lastp ffield" data-x="prices"><span>${last ? `<b>${esc([priceShort(last.cents, last.unit), dayTxt(last.day), last.store].filter(Boolean).join(" · "))}</b>` : `<b class="nop">Aucun prix</b>`}</span>${h.length > 1 ? `<i>${h.length}</i>` : ""}${ic("chart", BLUE, 22)}</button>`;
    };
    drawLast();
    /** 2.8.0 : produit lu par un code-barres : poids ou volume dans la Description, 1 paquet. */
    const fillScan = p => {
      if (p.source === "fiche") fill(p);
      else {
        d.querySelector("#nm").value = p.name;
        d.querySelector("#brand").value = [String(p.brand || "").trim(), p.unit && p.unit !== "piece" ? formatQty(p.qty, p.unit) : ""].filter(Boolean).join(" · "); showDesc();
        qty = 1; pack = 1; unit = "piece"; drawQty();
        if (p.ray) ray = p.ray;
        d.querySelector("#sugg").innerHTML = "";
      }
      later();
    };
    /**
     * 2.9.19 : code-barres scanné depuis la fiche (toujours validé) : nom, Description et catégorie sont remplacés ;
     * quantité, unité, photos et couleur restent. Code inconnu : rien ne change, il est seulement retenu avec le produit.
     */
    let forceCat = false, oldPrices = [];
    const replaceScan = p => {
      // 2.9.20 : saisi à la main jusqu'ici (aucun code) : ses prix, toutes listes, rejoignent ceux du nom scanné
      if (p.name && !code && !x.code) oldPrices = priceHistory(d.querySelector("#nm").value.trim());
      code = p.code; source = p.source;
      if (!p.name) { toast(`Code ${p.code} · inconnu des bases, à saisir`); persist(); return; }
      d.querySelector("#nm").value = p.name;
      d.querySelector("#brand").value = p.source === "fiche" ? withoutOldPrices(p.brand || "") : [String(p.brand || "").trim(), p.unit && p.unit !== "piece" ? formatQty(p.qty, p.unit) : ""].filter(Boolean).join(" · "); showDesc();
      d.querySelector("#sugg").innerHTML = "";
      ray = p.ray || "";
      // rayon inconnu : la catégorie déjà choisie reste
      const c = categoryOf({ name: p.name, ray });
      if (c !== OTHER) { d.querySelector("#cat").value = c; forceCat = true; }
      persist(); drawLast();
    };
    const fill = p => {
      d.querySelector("#nm").value = p.name; d.querySelector("#brand").value = p.brand || ""; showDesc();
      qty = p.qty || 1; pack = p.pack || 1; unit = p.unit || "piece"; drawQty(); if (p.ray) ray = p.ray;
      d.querySelector("#sugg").innerHTML = "";
    };
    let sugg = [];
    const showSugg = q => {
      sugg = suggestions(q).filter(p => !(p.name === d.querySelector("#nm").value && (p.brand || "") === d.querySelector("#brand").value));
      d.querySelector("#sugg").innerHTML = sugg.map((p, i) => `<button data-sg="${i}"><b>${esc(p.name)}</b>${p.brand ? `<small>${esc(firstLine(MD.plain(p.brand)))}</small>` : ""}<small>${esc(formatQty(p.qty, p.unit, p.pack))}</small></button>`).join("");
    };
    d.querySelector("#nm").addEventListener("input", e => showSugg(e.target.value));
    // photos et documents du produit
    const pending = [];
    const drawPh = () => {
      const have = isNew ? [] : st.tickets.filter(t => t.item === x.id);
      d.querySelector("#phs").innerHTML = have.map(t => `<span class="pbadge big" data-doc="${t.id}" data-th="${t.id}">${thumbs.get(t.id) ? `<img src="${thumbs.get(t.id)}" alt="">` : esc(ext(t))}</span>`).join("") +
        pending.map(f => `<span class="pbadge big">${esc((f.name.split(".").pop() || "DOC").toUpperCase().slice(0, 4))}</span>`).join("") +
        `<button class="pbadge big add" data-x="addph" aria-label="Joindre une photo ou un document">${ic("cam", BLUE, 22)}</button><input type="file" id="phf" multiple hidden>`;
      // 2.8.7 : le bouton Couleur est hors du cadre, au bout de la ligne
      d.querySelector("#phf").addEventListener("change", e => { e.stopPropagation(); for (const f of e.target.files) { if (f.size > 10 * 1024 * 1024) toast(`« ${f.name} » dépasse 10 Mo.`); else pending.push(f); } drawPh(); setTimeout(persist, 0); });
    };
    drawPh();
    const sel = d.querySelector("#cat");
    sel.addEventListener("change", () => {
      if (sel.value !== "+new") return;
      sel.value = curCat;
      newCategory(c => {
        if (!c) return;
        if (![...sel.options].some(o => o.value === c)) sel.add(new Option(c, c), sel.options[sel.options.length - 1]);
        sel.value = c;
      });
    });
    d.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.u && b.dataset.u !== unit) { kept[unit] = qty; unit = b.dataset.u; qty = kept[unit] || 1; drawQty(); drawLast(); } // y revenir rend sa quantité
      if (b.dataset.sg) fill(sugg[+b.dataset.sg]);
      if (b.dataset.x === "scan") scanProduct(replaceScan, null, true);
      if (b.dataset.x === "addph") d.querySelector("#phf").click();
      if (b.dataset.doc) { const t = st.tickets.find(t => t.id === b.dataset.doc); if (t) openDoc(st, t); }
      if (b.dataset.x === "prices") { persist(); priceChart(d.querySelector("#nm").value.trim(), drawLast, itemId ? { listId: st.id, itemId, store: st.store } : null, unit, pack > 1); }
      if (b.dataset.x === "color") colorDialog("Couleur", col, c => { col = c; b.querySelector("i").setAttribute("style", "background:" + swatch(c)); later(); });
      if (b.dataset.x === "cancel") { persist(true); close(); done(); }
      if (b.dataset.x === "del") { gone = true; clearTimeout(timer); if (itemId) LU.deleteItem(st.id, itemId); close(); render(); }
      if (b.dataset.u || b.dataset.sg) later();
    });
    // enregistrement continu : 0,8 s après le dernier changement, et à la fermeture
    let itemId = isNew ? null : x.id, savedCode = "", timer = 0, lastSnap = null;
    const later = () => { clearTimeout(timer); timer = setTimeout(persist, 800); };
    d.addEventListener("input", e => { later(); if (e.target.id === "nm") drawLast(); });
    d.addEventListener("change", later);
    const snap = () => JSON.stringify([...d.querySelectorAll("input,select,textarea")].map(e => e.value).concat([code, unit, qty, pack, col]));
    drawQty();
    lastSnap = snap();
    modal.querySelector(".veil").addEventListener("mousedown", e => { if (e.target.dataset.veil) { persist(true); setTimeout(() => { if (!modal.contains(d)) done(); }, 0); } }, true);
    // 3.0.0 : Échap aussi garde la fiche, comme celle d'une tâche
    let gone = false;
    new MutationObserver((_, obs) => { if (!d.isConnected) { obs.disconnect(); if (!gone) { persist(true); render(); } } }).observe(modal, { childList: true, subtree: true });
    // 2.9.5 : nouveau produit : la liste se recentre sur lui
    function done() { if (isNew && itemId && (S().lists[st.id])) focusItem(itemId); else render(); }
    // 2.9.5 : bouton « Scanner » de la liste : la fiche s'ouvre sur la caméra ; scan annulé avant toute saisie = fiche fermée
    if (startScan) scanProduct(p => { code = p.code; source = p.source; fillScan(p); }, () => { if (!itemId && !d.querySelector("#nm").value.trim()) close(); });
    /** end : fiche validée ou fermée ; 3.0.0 : même sans titre, elle est alors enregistrée, sauf si rien n'est saisi. */
    function persist(end) {
      clearTimeout(timer);
      {
        const typed = d.querySelector("#nm").value.trim(), name = typed || (end === true ? tr("Sans titre") : ""); if (!name) return;
        const now = snap(); if (now === lastSnap && !pending.length) return;
        const changed = now !== lastSnap; lastSnap = now;
        const f = { name, brand: d.querySelector("#brand").value.trim(), qty: 1, unit: "piece" };
        f.qty = qty; f.unit = unit; f.pack = unit === "piece" ? pack : 1;
        const c = d.querySelector("#cat").value;
        if (c && (forceCat || c !== curCat)) setCategory(name, c);
        forceCat = false;
        if (code) { f.code = code; if (code !== savedCode && typed) LU.rememberProduct(st.id, { code, name, brand: f.brand, qty: f.qty, unit: f.unit, pack: f.pack, source: source || "saisie" }); if (typed) savedCode = code; }
        if (ray) f.ray = ray;
        // la Description garde ses anciennes lignes de prix tant qu'on ne la change pas
        if (!isNew) { const cur = (itemNow(st.id, itemId) || x).brand || ""; f.brand = f.brand === withoutOldPrices(cur).trim() ? cur : [f.brand, oldPriceLines(cur)].filter(Boolean).join("\n"); }
        if (!itemId && proBlocked("item", st.id)) return;
        if (!itemId) itemId = LU.addItem(st.id, f); else if (changed) LU.editItem(st.id, itemId, f);
        if (oldPrices.length) { mergePrices(st.id, itemId, oldPrices); oldPrices = []; }
        if (changed) LU.setCol(LU.colKey.item(st.id, itemId), col);
        pending.splice(0).forEach(file => LU.addTicket(st.id, file, itemId));
      }
    }
  }

  // ------------------------------------------------------------ 2.9.31 : fenêtres en blocs (comme ui/Fiche.kt), images des notes
  /** Haut d'une fenêtre en blocs : titre, roue Couleur, corbeille rouge, coche verte. */
  const blockHead = (icon, title, col, trash, ok) => `<div class="bh">${icon}<h2>${title}</h2><button class="icon-del" data-x="color" aria-label="Couleur" title="Couleur"><i class="cwheel" style="background:${swatch(col)}"></i></button><button class="icon-del" data-x="del" aria-label="${trash}" title="${trash}">${ic("del", "#b42318", 24)}</button><button class="icon-del okg" data-x="ok" aria-label="${ok}" title="${ok}">${ic("check", OKGREEN, 32)}</button></div>`;
  /** Fenêtre aux 9/10 de la hauteur ; keepacts : son haut est déjà complet (voir topActs). */
  function blockDialog(html) {
    modal.innerHTML = `<div class="veil" data-veil="1"><div class="dlg blocks keepacts" role="dialog" aria-modal="true">${html}</div></div>`;
    return modal.querySelector(".dlg");
  }

  /** Nouvelle liste du type choisi avant, avec les boutons Shopping / Action (2.9.35 : seule une Shopping list repart d'une autre). La corbeille ferme sans créer. */
  function newListDialog() {
    const kind = firstKind(), K = KINDS.find(k => k[0] === kind) || KINDS[0];
    // les listes archivées restent proposées, après les autres
    const same = kind !== "shop" ? [] : arranged(lists()).filter(l => l.kindKey === kind).sort((a, b) => isArch(a.id) - isArch(b.id));
    const stores = kind === "shop" ? knownStores().slice(0, 12) : [];
    let from = null, onlyLater = false, col = null;
    const d = blockDialog(`${blockHead(ic(K[1], BLUE, 24), "Nouvelle liste", col, "Annuler", "Créer")}
      <div class="blk"><input type="text" id="nm" class="bname" maxlength="80" placeholder="Nom" autocomplete="off"></div>
      ${kind === "shop" ? `<div class="blk stblk"><div class="stline"><span id="stic"></span><input type="text" id="store" list="stores" maxlength="60" placeholder="Magasin" autocomplete="off"></div>
        <datalist id="stores">${[...new Set([...knownStores(), ...STORES.map(c => c.name)])].map(n => `<option value="${esc(n)}">`).join("")}</datalist>
        ${stores.length ? `<div class="slide" id="stp">${stores.map(n => `<button class="cpill" data-s="${esc(n)}" translate="no">${esc(n)}</button>`).join("")}</div>` : ""}</div><div id="storehint"></div>` : ""}
      ${same.length ? `<div class="blk grow frm"><small>Repartir d’une liste (facultatif)</small><div id="from"></div></div>` : ""}`);
    d.classList.toggle("fit", kind !== "shop");
    const nm = d.querySelector("#nm"), inp = d.querySelector("#store"); capInput(nm); storeHint(d); nm.focus();
    const drawStore = () => {
      if (!inp) return; const v = inp.value.trim();
      d.querySelector("#stic").innerHTML = findStore(v) ? storeLogo(v, 24) : ic("store", BLUE, 22);
      d.querySelectorAll("[data-s]").forEach(b => b.classList.toggle("on", sameStore(b.dataset.s, v)));
    };
    drawStore(); if (inp) inp.addEventListener("input", drawStore);
    const drawFrom = () => {
      const box = d.querySelector("#from"); if (!box) return;
      box.innerHTML = same.map(l => { const n = l.items.length, on = l.id === from, late = l.items.filter(x => x.status === "later").length;
        return `<div class="fl"><button class="flr ${on ? "on" : ""}" data-f="${l.id}" aria-pressed="${on}"><b translate="no">${esc(displayName(l))}</b><span>${n} article${n > 1 ? "s" : ""}</span><i>${on ? ic("check", "#fff", 15) : ""}</i></button>
          ${on ? `<div class="flo"><button class="cpill ${onlyLater ? "" : "on"}" data-o="0">Tous (${n})</button><button class="cpill ${onlyLater ? "on" : ""}" data-o="1">Seulement reportés (${late})</button></div>` : ""}</div>`; }).join("");
    };
    drawFrom();
    const create = () => {
      const store = inp ? inp.value.trim() : "";
      const n = nm.value.trim() || ({ action: "Actions" }[kind] || store || "Courses");
      ui.cur = LU.createList(n, kind, from, onlyLater, store); if (col) LU.setCol(LU.colKey.list(ui.cur), col);
      ui.tab = "shop"; ui.notes = false; saveUi(); close(); render();
    };
    d.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.s) { inp.value = sameStore(b.dataset.s, inp.value) ? "" : b.dataset.s; inp.dispatchEvent(new Event("input")); }
      if (b.dataset.f) { from = from === b.dataset.f ? null : b.dataset.f; onlyLater = false; drawFrom(); }
      if (b.dataset.o) { onlyLater = b.dataset.o === "1"; drawFrom(); }
      if (b.dataset.x === "color") colorDialog("Couleur", col, c => { col = c; b.querySelector("i").setAttribute("style", "background:" + swatch(c)); });
      if (b.dataset.x === "del") close();
      if (b.dataset.x === "ok") create();
    });
    nm.addEventListener("keydown", e => { if (e.key === "Enter") create(); });
  }

  // ---------- noms proposés dans Demandeur et Responsable (comme NameBook, Fiche.kt)
  /** Minuscules sans accents, caractère pour caractère (même longueur : sert aussi à surligner). */
  const foldSame = s => String(s).split("").map(c => (c.toLowerCase()[0] || c).normalize("NFD")[0]).join("");
  /** D'abord les participants de la liste, puis les noms déjà utilisés dans toutes les listes. */
  function nameBook(st) {
    const clean = xs => { const seen = new Set(); return xs.map(x => (x || "").trim()).filter(x => x && x !== "?" && !seen.has(foldSame(x)) && seen.add(foldSame(x))).sort((a, b) => foldSame(a) < foldSame(b) ? -1 : 1); };
    const members = clean(st.members.filter(m => m.active).map(m => m.name)), have = new Set(members.map(foldSame));
    const used = clean(lists().filter(l => l.isTodo).flatMap(l => l.items.flatMap(x => [x.req, x.to]))).filter(n => !have.has(foldSame(n)));
    return members.map(n => [n, true]).concat(used.map(n => [n, false]));
  }
  function nameHints(book, typed, max = 6) {
    const t = foldSame(typed.trim()); if (!t) return [];
    const out = [];
    for (const [n, member] of book) {
      const f = foldSame(n); if (f === t) continue;
      let at = -1; for (let i = 0; i < f.length; i++) if ((i === 0 || !/[\p{L}\p{N}]/u.test(f[i - 1])) && f.startsWith(t, i)) { at = i; break; }
      if (at >= 0) out.push([n, member, at, at + t.length]);
      if (out.length === max) break;
    }
    return out;
  }
  /** Petite liste au-dessus du champ dès la première lettre ; clic, ou flèches et Entrée, met le nom. */
  function wireName(input, book, onPick) {
    const box = document.createElement("div"); box.className = "names"; box.hidden = true; input.parentElement.appendChild(box);
    let hits = [], cur = -1;
    const hide = () => { box.hidden = true; hits = []; cur = -1; };
    const draw = () => {
      if (!hits.length) return hide();
      box.innerHTML = hits.map(([n, m, a, b], i) => `<button type="button" data-n="${i}" class="${i === cur ? "on" : ""}"><span title="${m ? "Dans la liste" : "Déjà utilisé"}">${ic(m ? "person" : "history", BLUE, 18)}</span><span translate="no">${esc(n.slice(0, a))}<b>${esc(n.slice(a, b))}</b>${esc(n.slice(b))}</span></button>`).join("");
      box.hidden = false;
    };
    const pick = i => { input.value = hits[i][0]; hide(); onPick(); };
    input.addEventListener("input", () => { hits = nameHints(book, input.value); cur = -1; draw(); });
    input.addEventListener("blur", hide);
    input.addEventListener("keydown", e => {
      if (box.hidden) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); cur = e.key === "ArrowDown" ? (cur + 1) % hits.length : (cur <= 0 ? hits.length : cur) - 1; draw(); }
      else if (e.key === "Enter" && cur >= 0) { e.preventDefault(); pick(cur); }
      else if (e.key === "Escape") { e.stopPropagation(); hide(); }
    });
    box.addEventListener("mousedown", e => { e.preventDefault(); const b = e.target.closest("[data-n]"); if (b) pick(+b.dataset.n); });
  }

  /** Calendrier par mois (lundi en premier) : cb(jour à minuit UTC, ou 0 pour « Aucune »). */
  function pickDate(title, cur, cb) {
    const d = overlay(`<div class="dh"><h2>${title}</h2><button class="icon-del" data-x="no" aria-label="Fermer">${ic("x", "#4a5370", 24)}</button></div><div id="calbox"></div>`, "caldlg");
    const today = todayUtc(), m0 = new Date(cur || today); let month = Date.UTC(m0.getUTCFullYear(), m0.getUTCMonth(), 1);
    const draw = () => {
      const y = new Date(month).getUTCFullYear(), mo = new Date(month).getUTCMonth(), n = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(), off = (new Date(month).getUTCDay() + 6) % 7;
      let h = `<div class="cal"><div class="cal-h"><button data-c="-1" aria-label="Mois précédent">${ic("chevl", BLUE)}</button><b>${capF(fmtUtc(month, { month: "long" }))} ${y}</b><button data-c="1" aria-label="Mois suivant">${ic("chevr", BLUE)}</button></div><div class="cal-g">`;
      h += (lang() === "en" ? ["M", "T", "W", "T", "F", "S", "S"] : ["L", "M", "M", "J", "V", "S", "D"]).map(w => `<span class="wd">${w}</span>`).join("") + "<span></span>".repeat(off);
      for (let i = 1; i <= n; i++) { const t = Date.UTC(y, mo, i); h += `<button data-day="${t}" class="${t === cur ? "sel" : ""} ${t === today ? "td" : ""} ${t < today ? "past" : ""}">${i}</button>`; }
      d.querySelector("#calbox").innerHTML = h + `</div><div class="cal-q"><button data-day="${today}">Aujourd’hui</button><button data-day="${today + DAY}">Demain</button><button data-day="0">Aucune</button></div></div>`;
    };
    draw();
    d.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.c) { const t = new Date(month); month = Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + +b.dataset.c, 1); draw(); return; }
      d.close(); if (b.dataset.day != null) cb(+b.dataset.day);
    });
  }
  const shortDay = t => fmtUtc(t, { day: "2-digit", month: "2-digit", year: "2-digit" });

  // 2.9.32 : photo sans vrai nom : « Photo » et la date de son ajout (comme attachName du téléphone)
  const attName = (n, img, at) => { n = (n || "").trim(); return n && n !== "Photo" && n !== "Document" && !(img && /^[\d _-]+(\.\w+)?$/.test(n)) ? n : `${tr(img ? "Photo" : "Document")} ${new Date(at).toLocaleDateString(LOC(), { day: "2-digit", month: "2-digit" })} ${hourOf(at)}`; };
  /** Une pièce supprimée l'est chez tous les participants : toujours une confirmation. */
  function deleteFiles(st, ts, then) {
    const one = ts.length === 1, img = isImg(ts[0]), sh = isShared(st);
    askConfirm(!one ? `Supprimer ${ts.length} pièces jointes ?` : img ? "Supprimer cette photo ?" : "Supprimer ce document ?",
      !sh ? "" : !one ? "Elles disparaissent aussi chez les autres participants." : img ? "Elle disparaît aussi chez les autres participants." : "Il disparaît aussi chez les autres participants.",
      "Supprimer", () => { ts.forEach(t => { LU.deleteTicket(st.id, t.id); thumbs.delete(t.id); imgSizes.delete(t.id); }); render(); then(); });
  }
  /** Toutes les pièces d'une tâche (comme TaskFiles.kt) : la vignette ouvre la pièce en grand, sa case la choisit pour la supprimer. */
  function filesDialog(st, tickets, then) {
    const picked = new Set(), d = overlay("", "files keepacts");
    const draw = () => {
      const ts = tickets(); if (!ts.length) return d.close();
      picked.forEach(id => { if (!ts.some(t => t.id === id)) picked.delete(id); });
      const n = picked.size, full = n === ts.length;
      d.innerHTML = `<div class="dh"><h2>${tr("Pièces jointes")} · ${ts.length}</h2><button class="icon-del" data-x="no" aria-label="Fermer" title="Fermer">${ic("x", "#4a5370", 24)}</button></div>
        <div class="ftiles">${ts.map(t => { const on = picked.has(t.id), nm = esc(attName(t.file, isImg(t), t.at)), th = thumbs.get(t.id);
          return `<div class="ftile ${on ? "on" : ""}"><button class="th" data-open="${t.id}" title="Ouvrir en grand" aria-label="${nm}" translate="no"><span data-th="${t.id}">${th ? `<img src="${th}" alt="">` : esc(ext(t))}</span></button><button class="fbox" role="checkbox" aria-checked="${on}" aria-label="${nm}" data-pick="${t.id}">${ic(on ? "boxon" : "boxoff", on ? BLUE : "#5D6680", 24)}</button><small translate="no">${nm}</small></div>`; }).join("")}</div>
        <div class="muted">Touchez une pièce pour la voir en grand, sa case pour la choisir.</div>
        <div class="facts"><button class="fall" data-x="all">${full ? "Ne rien choisir" : "Tout choisir"}</button><button class="btn-red" data-x="del" ${n ? "" : "disabled"}>${ic("del", "#fff", 20)}<span>${n ? `Supprimer (${n})` : "Supprimer"}</span></button></div>`;
    };
    d.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.x === "no") return d.close();
      if (b.dataset.open) { const t = tickets().find(t => t.id === b.dataset.open); if (t) isImg(t) ? imageViewer(st, t, draw) : openDoc(st, t); return; }
      if (b.dataset.pick) { const id = b.dataset.pick; picked.has(id) ? picked.delete(id) : picked.add(id); draw(); const f = d.querySelector(`[data-pick="${id}"]`); if (f) f.focus(); return; }
      if (b.dataset.x === "all") { const ts = tickets(); if (picked.size === ts.length) picked.clear(); else ts.forEach(t => picked.add(t.id)); draw(); }
      if (b.dataset.x === "del") deleteFiles(st, tickets().filter(t => picked.has(t.id)), () => { draw(); then(); });
    });
    draw();
  }

  /** Fiche d'une tâche : titre et description prennent toute la place, le reste tient sur deux ou trois lignes. */
  function taskDialog(st, x) {
    const isNew = !x;
    x = x || { name: "", brand: "", qty: 1, unit: "piece", to: "", prio: 2, due: 0, req: "" };
    const dates = { due: x.due || 0, asked: isNew ? todayUtc() : askedDay(x) };
    let pr = Math.min(3, Math.max(1, x.prio || 2)), col = isNew ? null : LU.colOf(LU.colKey.item(st.id, x.id));
    const name = (id, label, v, ph) => `<label class="cell nmc"><small>${label}</small><input type="text" id="${id}" value="${esc(v || "")}" maxlength="80" placeholder="${ph}" autocomplete="off"></label>`;
    const date = (f, label) => `<button class="cell dtc" data-date="${f}" title="Changer la date"><span><small>${label}</small><b id="${f}Txt"></b></span>${ic("cal", BLUE, 20)}</button>`;
    const PR = [[3, "up2"], [2, "equal"], [1, "down2"]];
    const prios = `<span class="prs">${PR.map(([p, i]) => `<button data-p="${p}" style="--c:${prio(p)[1]}" title="${prio(p)[0]}" aria-label="Priorité ${prio(p)[0].toLowerCase()}">${ic(i, "currentColor", 17)}</button>`).join("")}</span>`;
    const sep = `<i class="vsep"></i>`;
    const d = blockDialog(`${blockHead("", isNew ? "Ajouter" : "Modifier", col, "Supprimer", "Fermer")}
      <div class="blk grow tblk"><textarea id="nm" rows="1" class="bname" maxlength="120" placeholder="Titre" autocomplete="off">${esc(titleOf(x.name))}</textarea>
        <span class="descwrap tdesc"><input type="hidden" id="brand" value="${esc(x.brand)}"><div class="descpv ntx" role="textbox" aria-multiline="true" aria-label="Description" spellcheck="true" data-ph="${esc(tr("Description"))}"></div><button class="descopen" title="Ouvrir en grand" aria-label="Ouvrir en grand">${EXPAND}</button></span></div>
      <div class="blk line">${name("req", "Demandeur", x.req, "Nom")}<span class="arw" title="demande à">${ic("arrow", BLUE, 22)}</span>${name("to", "Responsable", x.to, "Nom")}</div>
        <div class="blk line">${date("asked", "Demandé le")}${sep}${date("due", "Objectif")}${sep}${prios}</div>
      <div class="attrow"><button class="att" data-x="photo" aria-label="Joindre une photo" title="Joindre une photo">${ic("cam", BLUE, 22)}</button><button class="att" data-x="doc" aria-label="Joindre un document" title="Joindre un document">${ic("clip", BLUE, 22)}</button><button class="attn" data-x="files" title="Voir les pièces jointes" hidden></button><div class="slide" id="pcs"></div>
        <input type="file" id="phf" accept="image/*" multiple hidden><input type="file" id="dcf" multiple hidden></div>`);
    const q = s => d.querySelector(s), ti = q("#nm"), grow = () => { ti.style.height = "auto"; ti.style.height = ti.scrollHeight + "px"; };
    capInput(ti); ti.addEventListener("input", () => { if (ti.value.includes("\n")) ti.value = ti.value.replace(/\n/g, ""); grow(); });
    ti.addEventListener("keydown", e => { if (e.key === "Enter") e.preventDefault(); });
    setTimeout(grow, 0); if (isNew) ti.focus();
    const toDesc = wireDescHere(d, "brand", () => ti.value.trim() || "Description", () => later());
    const book = nameBook(st);
    ["#req", "#to"].forEach(s => { const i = q(s); if (i) { capInput(i); wireName(i, book, () => later()); } });
    const drawDates = () => { for (const f of ["due", "asked"]) { const b = q(`#${f}Txt`); if (b) { b.textContent = dates[f] ? shortDay(dates[f]) : tr("Date"); b.classList.toggle("none", !dates[f]); } } };
    const drawPrio = () => d.querySelectorAll("[data-p]").forEach(b => { b.classList.toggle("on", +b.dataset.p === pr); b.setAttribute("aria-pressed", +b.dataset.p === pr); });
    drawDates(); drawPrio();
    // pièces jointes : pastilles icône + nom, sur une ligne qui glisse
    const pending = [];
    const tickets = () => { const L = S().lists[st.id]; return itemId && L ? LU.state(L).tickets.filter(t => t.item === itemId) : []; };
    // 2.9.35 (Pascal) : nombre de pièces, puis chaque pièce avec sa croix
    const pill = (nm, img, id, i) => `<span class="fpill"><button ${id ? `data-doc="${id}" title="Ouvrir en grand"` : "disabled"}><i class="${img ? "im" : ""}">${ic(img ? "img" : "file", img ? "#fff" : "#d92d20", 16)}</i><span translate="no">${esc(nm)}</span></button><button class="fx" ${id ? `data-fx="${id}"` : `data-fp="${i}"`} title="Supprimer" aria-label="Supprimer">${ic("x", "#b42318", 14)}</button></span>`;
    const drawPcs = () => { const h = tickets().map(t => pill(attName(t.file, isImg(t), t.at), isImg(t), t.id)).join("") + pending.map((f, i) => pill(attName(f.name, f.type.startsWith("image/"), Date.now()), f.type.startsWith("image/"), null, i)).join(""), n = tickets().length + pending.length, nb = q(".attn"); nb.hidden = !n; nb.textContent = n; nb.setAttribute("aria-label", n > 1 ? `${n} pièces jointes` : "1 pièce jointe"); if (q("#pcs").dataset.h !== h) { q("#pcs").innerHTML = h; q("#pcs").dataset.h = h; } };
    ["#phf", "#dcf"].forEach(s => q(s).addEventListener("change", e => {
      e.stopPropagation(); for (const f of e.target.files) { if (f.size > 10 * 1024 * 1024) toast(`« ${f.name} » dépasse 10 Mo.`); else pending.push(f); }
      e.target.value = ""; drawPcs(); persist();
    }));
    // enregistrement continu : 0,8 s après le dernier changement, et à la fermeture
    let itemId = isNew ? null : x.id, timer = 0;
    const later = () => { clearTimeout(timer); timer = setTimeout(persist, 800); };
    const snap = () => JSON.stringify([ti.value, q("#brand").value, q("#req").value, q("#to").value, pr, dates.due, dates.asked, col]);
    let last = snap();
    /** end : fiche validée ou fermée ; 3.0.0 : même sans titre, elle est alors enregistrée, sauf si rien n'est saisi. */
    function persist(end) {
      clearTimeout(timer);
      const nm = ti.value.trim() || (end === true ? tr("Sans titre") : ""); if (!nm) return;
      const now = snap(); if (now === last && !pending.length) return;
      if (!itemId && proBlocked("item", st.id)) return;
      const changed = now !== last; last = now;
      const f = { name: nm, brand: q("#brand").value.trim(), qty: x.qty, unit: x.unit, todo: { to: q("#to").value.trim(), prio: pr, due: dates.due, req: q("#req").value.trim() } };
      if ((isNew || dates.asked !== askedDay(x) || x.asked)) f.todo.asked = dates.asked > 0 ? dates.asked : -1;
      if (!itemId) itemId = LU.addItem(st.id, f); else if (changed) LU.editItem(st.id, itemId, f);
      if (changed) LU.setCol(LU.colKey.item(st.id, itemId), col);
      pending.splice(0).forEach(file => LU.addTicket(st.id, file, itemId).then(drawPcs));
      drawPcs();
    }
    d.refresh = drawPcs; drawPcs();
    d.addEventListener("input", later);
    q(".tblk").addEventListener("click", e => { if (e.target === e.currentTarget || e.target.classList.contains("tdesc")) toDesc(); });
    d.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.p) { pr = +b.dataset.p; drawPrio(); later(); }
      if (b.dataset.date) { const f = b.dataset.date; pickDate(f === "due" ? "Date d’objectif" : "Date de demande", dates[f], t => { dates[f] = t; drawDates(); later(); }); }
      if (b.dataset.doc) { const t = tickets().find(t => t.id === b.dataset.doc); if (t) isImg(t) ? imageViewer(st, t) : openDoc(st, t); }
      if (b.dataset.fp) { pending.splice(+b.dataset.fp, 1); drawPcs(); }
      if (b.dataset.fx) { const t = tickets().find(t => t.id === b.dataset.fx); if (t) deleteFiles(st, [t], drawPcs); }
      if (b.dataset.x === "files") filesDialog(st, tickets, drawPcs);
      if (b.dataset.x === "photo") q("#phf").click();
      if (b.dataset.x === "doc") q("#dcf").click();
      if (b.dataset.x === "color") colorDialog("Couleur", col, c => { col = c; b.querySelector("i").setAttribute("style", "background:" + swatch(c)); later(); });
      if (b.dataset.x === "ok") { persist(true); close(); render(); }
      if (b.dataset.x === "del") { gone = true; clearTimeout(timer); if (itemId) LU.deleteItem(st.id, itemId); close(); render(); }
    });
    // Échap ou clic à côté : rien n'est perdu
    let gone = false;
    new MutationObserver((_, obs) => { if (!d.isConnected) { obs.disconnect(); if (!gone) { persist(true); render(); } } }).observe(modal, { childList: true, subtree: true });
  }

  // ---------- images (note, fiche d'une tâche), comme ui/NoteImages.kt
  const noteImages = st => st.tickets.filter(isImg).sort((a, b) => a.at - b.at);
  /** Adresse et taille d'une image de la liste ; null tant que son fichier n'est pas là. */
  const imgSizes = new Map();
  async function imageOf(st, t) {
    if (imgSizes.has(t.id)) return imgSizes.get(t.id);
    const b = await LU.ticketFile(st.id, t); if (!b) return null;
    const url = thumbs.get(t.id) || URL.createObjectURL(b), im = new Image(); im.src = url;
    try { await im.decode(); } catch { return null; }
    thumbs.set(t.id, url);
    const r = { url, w: im.naturalWidth, h: im.naturalHeight }; imgSizes.set(t.id, r); return r;
  }
  /** Verticale : moitié de la largeur (deux qui se suivent : côte à côte) ; horizontale : toute la largeur. */
  function imageRows(xs, tall) {
    const out = [];
    for (let i = 0; i < xs.length;) { const n = tall(xs[i]) && i + 1 < xs.length && tall(xs[i + 1]) ? 2 : 1; out.push(xs.slice(i, i + n)); i += n; }
    return out;
  }
  /** Image réduite à 1600 px, en JPEG, comme celles prises par le téléphone. */
  async function smallImage(file) {
    const bmp = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, "image/jpeg", 0.8)); if (!b) throw new Error("image");
    return new File([b], "Photo", { type: "image/jpeg" });
  }
  /** Image en plein écran : Partager, Enregistrer sur le PC, Supprimer. */
  async function imageViewer(st, t, then) {
    const w = document.createElement("div"); w.className = "viewer"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.tabIndex = -1;
    w.innerHTML = `<button class="vx" data-x="no" aria-label="Fermer" title="Fermer">${ic("x", "#fff", 28)}</button><div class="vimg"></div>
      <div class="vacts"><button data-x="share">${ic("sharei", "#fff", 24)}Partager</button><button data-x="save">${ic("download", "#fff", 24)}Enregistrer</button><button data-x="del">${ic("del", "#ff8a80", 24)}Supprimer</button></div>`;
    document.body.appendChild(w); w.focus();
    const shut = () => w.remove(), blob = () => LU.ticketFile(st.id, t), name = (t.file || "Photo").replace(/\.jpe?g$/i, "");
    w.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); shut(); } });
    w.addEventListener("click", async e => {
      const b = e.target.closest("[data-x]"); if (!b) { if (e.target.classList.contains("vimg")) shut(); return; }
      if (b.dataset.x === "no") return shut();
      if (b.dataset.x === "del") return askConfirm("Supprimer cette image ?", isShared(st) ? "Elle disparaît aussi chez les autres participants." : "", "Supprimer", () => { LU.deleteTicket(st.id, t.id); thumbs.delete(t.id); imgSizes.delete(t.id); shut(); render(); if (then) then(); });
      const f = await blob(); if (!f) return toast("Fichier pas encore disponible : le téléphone qui l’a ajouté doit être en ligne.");
      if (b.dataset.x === "save") { const a = document.createElement("a"), u = URL.createObjectURL(f); a.href = u; a.download = name + (/png/.test(t.mime) ? ".png" : ".jpg"); a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000); toast("Image enregistrée"); }
      if (b.dataset.x === "share") {
        const file = new File([f], name + ".jpg", { type: t.mime });
        if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch {} return; }
        // pas de partage dans ce navigateur : l'image est copiée, prête à coller
        try {
          const bmp = await createImageBitmap(f), c = document.createElement("canvas"); c.width = bmp.width; c.height = bmp.height; c.getContext("2d").drawImage(bmp, 0, 0);
          await navigator.clipboard.write([new ClipboardItem({ "image/png": await new Promise(r => c.toBlob(r, "image/png")) })]); toast("Image copiée : collez-la dans un mail ou un message.");
        } catch { toast("Partage impossible"); }
      }
    });
    const r = await imageOf(st, t);
    w.querySelector(".vimg").innerHTML = r ? `<img src="${r.url}" alt="Image">` : `<span>Fichier pas encore disponible : le téléphone qui l’a ajouté doit être en ligne.</span>`;
  }

  // ---------- archives (Shopping lists), comme ArchivesPage
  const isArch = id => (lay().arch || []).includes(id);
  /** Archive une liste (elle sort de son groupe), ou la remet dans la section Shopping. */
  const archiveList = (id, on) => editLay(l => { l.arch = l.arch.filter(x => x !== id); if (on) { l.arch.push(id); delete l.groupOf[id]; } });
  const archives = () => arranged(lists()).filter(l => l.kindKey === "shop" && isArch(l.id));
  function archView() {
    const xs = archives();
    return `<header class="top"><span class="archic">${ic("archive", BLUE, 24)}</span><div class="t"><b>Archives</b></div><span class="grow"></span><button class="icon-btn" data-act="page" data-v="lists" aria-label="Fermer" title="Fermer">${ic("x", "#4a5370", 26)}</button></header>
      <div class="archs">${xs.map(l => {
        const left = l.items.filter(i => i.status === "todo").length, got = l.items.filter(i => i.status === "cart").length, nm = esc(displayName(l));
        return `<div class="lrow arow" draggable="true" data-list="${l.id}" data-act="open" data-id="${l.id}"><span class="handle">${ic("drag", "#9aa3b5", 22)}</span>${findStore(l.store) ? `<span class="lic w">${storeLogo(l.store, 28)}</span>` : `<span class="lic">${ic("cartic", "#7c86a3", 20)}</span>`}
          <span class="nm"><b>${raw(displayName(l))}</b><small>${l.store ? storePill(l.store) + " " : ""}${esc((left ? `${left} à prendre` : `${got} pris`) + " · " + l.members.filter(m => m.active).map(m => m.name).join(", "))}</small></span>
          <button class="more" data-act="listmenu" data-id="${l.id}" aria-label="Gérer ${nm}">${ic("more", "#5d6680", 20)}</button></div>`;
      }).join("") || `<div class="empty">Aucune liste archivée.</div>`}</div>`;
  }

  // ------------------------------------------------------------ 3.1.0 : roulettes de la quantité (comme ui/QtyWheel.kt)
  const QSTEP = { piece: 1, kg: 0.1, l: 0.25 };
  const qtyText = v => lang() === "en" ? num(v).replace(",", ".") : num(v);
  /** Une roulette (kg, L), ou deux : « 3 pièces . » (pas de paquet), « 3 paquets de 5 », dans box ; onChange(quantité, pièces par paquet). */
  function qtyWheels(box, unit, qty, pack, onChange) {
    const pk = unit === "piece";
    box.innerHTML = `<div class="qw" data-k="q"></div><span class="w1${pk ? " wpk" : ""}" data-w="${pk ? tr("paquets de") : ""}"></span>${pk ? `<div class="qw" data-k="p"></div>` : ""}`;
    const words = () => {
      box.querySelector(".w1").textContent = tr(pk ? (pack > 1 ? (qty > 1 ? "paquets de" : "paquet de") : qty > 1 ? "pièces" : "pièce") : unit === "kg" ? "kg" : "L");
    };
    qtyWheel(box.querySelector('[data-k="q"]'), qty, QSTEP[unit], pk ? 100 : 20, "Quantité", v => { qty = v; words(); onChange(qty, pack); });
    if (pk) qtyWheel(box.querySelector('[data-k="p"]'), pack, 1, 100, "Pièces par paquet", v => { pack = v; words(); onChange(qty, pack); }, true);
    words();
  }
  /** Le pointeur parti de la roulette la garde, même très loin d'elle ; le centre ouvre la saisie, le haut ou le bas change d'un cran. */
  function qtyWheel(el, value, step, max, label, onChange, dot) {
    const show = v => dot && v === 1 ? "." : qtyText(v); // dot : 1 s'écrit « . » (pas de paquet)
    const ROW = 22, whole = step === 1;
    let pos = value / step, drag = null, raf = 0, typing = false;
    const last = () => Math.floor(Math.max(max, value) / step + 1e-6), at = k => Math.round(k * step * 1000) / 1000;
    const clamp = p => Math.min(last(), Math.max(1, p));
    Object.assign(el, { tabIndex: 0 }); el.setAttribute("role", "slider"); el.setAttribute("aria-label", tr(label));
    const set = v => { if (Math.abs(v - value) > 1e-9) { value = v; onChange(v); } };
    const draw = () => {
      el.setAttribute("aria-valuemin", at(1)); el.setAttribute("aria-valuemax", at(last())); el.setAttribute("aria-valuenow", value); el.setAttribute("aria-valuetext", qtyText(value));
      if (typing) return;
      // valeur entre deux crans (0,850 kg d'un ticket) : écrite telle quelle au centre, entre ses deux voisines
      const still = !drag && !raf, f = Math.floor(pos + 1e-6), exact = still && Math.abs(value / step - Math.round(value / step)) > 1e-3;
      const rows = exact ? [[f, -1], [null, 0], [f + 1, 1]] : [-2, -1, 0, 1, 2, 3].map(i => [f + i, f + i - pos]);
      el.innerHTML = rows.filter(([k]) => k == null || (k >= 1 && (exact || k <= last()))).map(([k, d]) => { const s = show(k == null ? value : at(k)); return `<b class="${Math.abs(d) < .5 ? "on" : ""}${s.length > 4 ? " long" : ""}" style="top:${(1 + d) * ROW}px">${s}</b>`; }).join("");
    };
    const go = to => {
      cancelAnimationFrame(raf); const a = pos, b = clamp(Math.round(to)), t0 = performance.now();
      set(at(b)); // gardé tout de suite : la fiche peut se fermer pendant que la roulette finit de tourner
      const tick = now => { const t = Math.min(1, (now - t0) / 220), e = 1 - (1 - t) ** 3; pos = a + (b - a) * e; raf = t < 1 && el.isConnected ? requestAnimationFrame(tick) : 0; if (!raf) pos = b; draw(); };
      raf = requestAnimationFrame(tick);
    };
    const type = () => {
      typing = true; el.innerHTML = `<input type="text" inputmode="${whole ? "numeric" : "decimal"}" maxlength="6" value="${dot && value === 1 ? "" : qtyText(value)}" aria-label="${esc(tr(label))}">`;
      const i = el.querySelector("input"); i.focus(); i.select();
      const end = ok => { if (!typing) return; typing = false; const v = parseFloat(i.value.replace(",", ".")); if (ok && v > 0 && v < 10000) set(whole ? Math.max(1, Math.round(v)) : Math.round(v * 1000) / 1000); pos = value / step; draw(); };
      i.onblur = () => end(true);
      i.oninput = e => { e.stopPropagation(); const v = parseFloat(i.value.replace(",", ".")); if (v > 0 && v < 10000) set(whole ? Math.max(1, Math.round(v)) : Math.round(v * 1000) / 1000); };
      i.onkeydown = e => { e.stopPropagation(); if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); end(true); el.focus(); } };
    };
    el.onpointerdown = e => {
      if (typing) return;
      e.preventDefault(); el.focus(); cancelAnimationFrame(raf); raf = 0;
      pos = Math.round(pos); drag = { y: e.clientY, p: pos, l: e.clientY, t: e.timeStamp, v: 0, far: false }; try { el.setPointerCapture(e.pointerId); } catch {}
    };
    el.onpointermove = e => {
      if (!drag) return; const dy = e.clientY - drag.y; if (!drag.far && Math.abs(dy) < 4) return; drag.far = true;
      const dt = e.timeStamp - drag.t; if (dt > 0) { drag.v = .6 * drag.v + .4 * (drag.l - e.clientY) / dt; drag.l = e.clientY; drag.t = e.timeStamp; }
      pos = clamp(drag.p - dy / ROW); set(at(Math.round(pos))); draw();
    };
    el.onpointerup = e => {
      if (!drag) return; const g = drag; drag = null;
      if (g.far) return go(pos + Math.max(-4, Math.min(4, (e.timeStamp - g.t > 80 ? 0 : g.v) * 160 / ROW)));
      const y = e.clientY - el.getBoundingClientRect().top;
      if (y < ROW) go(pos - 1); else if (y > 2 * ROW) go(pos + 1); else type();
    };
    el.onpointercancel = () => { if (drag) { drag = null; go(pos); } };
    el.onwheel = e => { if (typing) return; e.preventDefault(); go((raf ? value / step : pos) + Math.sign(e.deltaY)); };
    el.onkeydown = e => {
      if (typing) return; const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); go(Math.round(value / step) + k); } else if (e.key === "Enter" || /^\d$/.test(e.key)) { e.preventDefault(); type(); if (e.key !== "Enter") { const i = el.querySelector("input"); i.value = e.key; i.oninput(e); } }
    };
    draw();
  }
  // ------------------------------------------------------------ Corbeille : éléments jetés d'un type (2.8.0, comme ThrownPage)
  function thrownView(k) {
    const xs = thrown(k), by = new Map();
    xs.forEach(([l, g]) => { if (!by.has(l.id)) by.set(l.id, [l, []]); by.get(l.id)[1].push(g); });
    let h = `<header class="top"><h1>${THROWN[k]}</h1><span class="grow"></span>${xs.length ? `<button class="btn-line red" data-act="purgeall" data-v="${k}">${ic("delforever", "#b42318", 18)} Tout effacer</button>` : ""}<button class="icon-del" data-act="closetrash" aria-label="Fermer" title="Fermer">${ic("x", "#4a5370", 24)}</button></header>`;
    if (!xs.length) h += `<div class="empty">Rien dans la corbeille.</div>`;
    for (const [l, gs] of by.values()) {
      h += `<div class="tlist">${raw(displayName(l))}</div>` + gs.map(g => `<div class="trow2"><span class="nm"><b>${raw(g.item.name)}</b><small>${k === "shop" ? "Supprimé le" : "Supprimée le"} ${dayTxtLocal(g.at)}${g.who ? " par " + esc(g.who) : ""}</small></span>
        <button class="icon-del" data-act="restoreitem" data-v="${l.id}" data-id="${g.item.id}" aria-label="Restaurer « ${esc(g.item.name)} »" title="Restaurer">${ic("undo", BLUE, 22)}</button>
        <button class="icon-del" data-act="purgeitem" data-v="${l.id}" data-id="${g.item.id}" aria-label="Effacer « ${esc(g.item.name)} » définitivement" title="Effacer définitivement">${ic("x", "#b42318", 22)}</button></div>`).join("");
    }
    return h;
  }
  const dayTxtLocal = t => { const d = new Date(t), dd = String(d.getDate()).padStart(2, "0"), mm = String(d.getMonth() + 1).padStart(2, "0"); return lang() === "en" ? `${mm}/${dd}/${d.getFullYear()}` : `${dd}/${mm}/${d.getFullYear()}`; };

  // ------------------------------------------------------------ page Messagerie (2.7.11, comme ConversationsPage du téléphone)
  function msgPage(ls) {
    const L = ui.msgList && S().lists[ui.msgList];
    if (L) return msgConv(LU.state(L));
    const me = S().ident.name, who = w => w === me ? "Vous" : w;
    const rows = ls.filter(l => l.questions.length || l.members.some(m => m.active && m.name !== me)).map(l => {
      const all = l.questions.flatMap(q => [q, ...q.answers]); const last = all.sort((a, b) => b.at - a.at)[0];
      return { l, n: LU.unread(l).length, last };
    }).sort((a, b) => b.n - a.n || ((b.last || {}).at || 0) - ((a.last || {}).at || 0));
    return `<div class="mpage"><h2>Messagerie</h2>${rows.length ? rows.map(({ l, n, last }) =>
      `<div class="cvrow ${n ? "u" : ""}" data-act="msgopen" data-id="${l.id}" role="button" tabindex="0"><span class="lic">${ic(KINDS.find(k => k[0] === l.kindKey)[1], BLUE, 22)}</span>
        <span class="nm"><b>${raw(displayName(l))}</b><small>${last ? esc(who(last.who) + " : " + last.text) : "Aucun message"}</small></span>${n ? `<i class="cnt">${n}</i>` : ""}</div>`).join("")
      : `<div class="muted">Aucune conversation. Les messages des listes partagées arrivent ici.</div>`}</div>`;
  }
  /** Début proposé d'un message à tous (2.9.29) : note ou Action list ; laissé seul, il ne part pas. */
  const aboutText = st => st.isNote || st.kindKey === "action" ? `${tr(st.isNote ? "Concernant la note" : "Concernant la liste d’actions")} ${displayName(st)}${lang() === "en" ? ":" : " :"}\n\n` : "";
  /** Champ d'un message à tous : Entrée envoie, Maj + Entrée va à la ligne. */
  const askField = (id, ph, start) => `<textarea id="${id}" class="ask" rows="${start ? 4 : 1}" placeholder="${ph}">${esc(start)}</textarea>`;
  document.addEventListener("keydown", e => { if (e.target.matches && e.target.matches("textarea.ask") && e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.target.form.requestSubmit(); } });
  function msgConv(st) {
    const unread = new Set(LU.unread(st).map(u => u[0]));
    const when = t => new Date(t).toLocaleString(LOC(), { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
    const qs = st.questions.slice().sort((a, b) => b.at - a.at);
    if (unread.size) setTimeout(() => LU.markSeen(st), 0); // seulement s'il y a du nouveau (markSeen redessine)
    return `<div class="mpage"><button class="chip" data-act="msgall">${ic("msg", BLUE, 18)} Toutes les conversations</button><h2>${raw(displayName(st))}</h2>
      <form class="mform" data-mq="" style="display:flex;gap:8px">${askField("mq", "Message à tous", aboutText(st))}<button class="btn-grad">Envoyer</button></form>
      ${qs.length ? "" : `<div class="muted">Aucun message.</div>`}
      ${qs.map(q => { const it = q.item ? st.items.find(x => x.id === q.item) : null;
        return `<div class="q"><div class="who">${unread.has(q.id) ? `<span class="new">● </span>` : ""}${esc(q.who)} · ${when(q.at)}${it ? " · " + esc(it.name) : ""}</div><div class="qt">${raw(q.text)}</div>
        ${q.answers.map(a => `<div class="ans"><div class="who">${esc(a.who)} · ${when(a.at)}</div><span class="qt">${raw(a.text)}</span></div>`).join("")}
        <form class="mform" data-mq="${q.id}"><input type="text" id="mq-${q.id}" placeholder="Répondre"><button class="btn-line">Répondre</button></form></div>`; }).join("")}</div>`;
  }
  app.addEventListener("submit", e => {
    const f = e.target.closest(".mform"); if (!f) return;
    e.preventDefault();
    const inp = f.querySelector("input, textarea"), t = inp.value.trim(); if (!t || !ui.msgList) return;
    if (inp.id === "mq" && t === aboutText(LU.state(S().lists[ui.msgList])).trim()) return;
    if (f.dataset.mq) LU.answer(ui.msgList, f.dataset.mq, t); else LU.ask(ui.msgList, t, null);
    inp.value = ""; inp.blur(); setTimeout(render, 100);
  });

  let chatCtx = null;
  function chatDialog(listId, itemId) {
    chatCtx = { listId, itemId };
    dialog(`<div class="chat-body"></div>`).classList.add("chat");
    refreshChat(true);
  }
  function refreshChat(first) {
    const d = modal.querySelector(".dlg.chat"); if (!d || !chatCtx) return;
    const L = S().lists[chatCtx.listId]; if (!L) return close();
    const st = LU.state(L);
    const item = chatCtx.itemId ? st.items.find(x => x.id === chatCtx.itemId) : null;
    const qs = st.questions.filter(q => !chatCtx.itemId || q.item === chatCtx.itemId).slice().sort((a, b) => b.at - a.at);
    const unread = new Set(LU.unread(st).map(u => u[0]));
    const q0 = d.querySelector("#q"), draft = !first && q0 ? q0.value : null; // message commencé : gardé
    const typing = d.querySelector("input:focus, textarea:focus");
    if (typing && !first) return; // ne pas effacer une réponse en cours
    const when = t => new Date(t).toLocaleString(LOC(), { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
    d.innerHTML = `<div class="dh"><h2>${item ? raw(item.name) : "Messages · " + raw(displayName(st))}</h2><button class="icon-del" data-x="cancel" aria-label="Fermer">${ic("x", "#4a5370", 24)}</button></div>
      <form id="ask" style="display:flex;gap:8px">${askField("q", item ? "Message sur ce produit" : "Message à tous", draft != null ? draft : item ? "" : aboutText(st))}<button class="btn-grad">Envoyer</button></form>
      ${qs.length ? "" : `<div class="empty" style="padding:8px 0">Aucun message.</div>`}
      ${qs.map(q => {
        const it = q.item ? st.items.find(x => x.id === q.item) : null;
        return `<div class="q"><div class="who">${unread.has(q.id) ? `<span class="new">● </span>` : ""}${esc(q.who)} · ${when(q.at)}${it && !item ? " · " + esc(it.name) : ""}</div><div class="qt">${raw(q.text)}</div>
        ${q.answers.map(a => `<div class="ans"><div class="who">${esc(a.who)} · ${when(a.at)}</div><span class="qt">${raw(a.text)}</span></div>`).join("")}
        <form data-q="${q.id}"><input type="text" placeholder="Répondre"><button class="btn-line">Répondre</button></form></div>`;
      }).join("")}`;
    LU.markSeen(st);
    capInput(d.querySelector("#q"));
    if (first) { const q = d.querySelector("#q"); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  }
  modal.addEventListener("submit", e => {
    e.preventDefault(); if (!chatCtx) return;
    const f = e.target, inp = f.querySelector("input, textarea"), t = inp.value.trim(); if (!t) return;
    if (f.id === "ask" && !chatCtx.itemId && t === aboutText(LU.state(S().lists[chatCtx.listId])).trim()) return;
    if (f.id === "ask") LU.ask(chatCtx.listId, t, chatCtx.itemId); else LU.answer(chatCtx.listId, f.dataset.q, t);
    inp.value = ""; inp.blur(); setTimeout(() => refreshChat(true), 100);
  });
  modal.addEventListener("click", e => { const b = e.target.closest("[data-x='cancel']"); if (b && modal.querySelector(".chat")) { chatCtx = null; close(); } });

  const names = xs => xs.slice(0, 4).map(x => x.name || displayName(x)).join(", ") + (xs.length > 4 ? "…" : "");
  /** 2.7.7 : suppression d'une ligne de séparation : keep = [titre, détail] du choix « seulement le séparateur » (coché d'office), ou null. */
  function askChoice(title, keep, all, yes, onYes) {
    const opt = (v, t, on, red) => `<label class="sepch ${red ? "red" : ""}"><input type="radio" name="sepch" value="${v}" ${on ? "checked" : ""}><span><b>${esc(t[0])}</b>${t[1] ? `<small>${esc(t[1])}</small>` : ""}</span></label>`;
    const d = overlay(`<h2>${esc(title)}</h2>${keep ? opt("keep", keep, true) + opt("all", all, false, true) : `<div class="muted" style="white-space:pre-line">${esc(all[1])}</div>`}
      <div class="acts"><button class="btn-line" data-x="no">Annuler</button><button class="btn-red" data-x="ok">${esc(yes || "Supprimer")}</button></div>`, "keepacts");
    d.addEventListener("click", e => { const b = e.target.closest("[data-x]"); if (!b) return; const r = d.querySelector("input[name=sepch]:checked"); d.close(); if (b.dataset.x === "ok") onYes(!r || r.value === "all"); });
  }
  // 2.7.7 (comme Repo.deleteCategory) : produits → « Autre » (et y restent) ; avec produits : ceux affichés dessous dans cet onglet
  function deleteCategoryAsk(st, c) {
    const status = ui.tab === "shop" ? "todo" : ui.tab;
    const xs = st.items.filter(x => x.status === status && categoryOf(x) === c), n = xs.length;
    const what = n > 1 ? `${n} produits` : "le produit", gone = names(xs) + (n > 1 ? " : supprimés" : " : supprimé") + " pour tous les participants.";
    const run = all => {
      if (all) xs.forEach(x => LU.deleteItem(st.id, x.id));
      if (c === OTHER) return render();
      Object.values(S().lists).forEach(L => LU.state(L).items.forEach(x => { if (categoryOf(x) === c) S().prod[normalize(x.name)] = OTHER; }));
      for (const k of Object.keys(S().prod)) if (S().prod[k] === c) S().prod[k] = OTHER;
      S().cats = cats().filter(x => x !== c);
      S().closed = S().closed.filter(k => k.slice(k.indexOf("|") + 1) !== c);
      LU.save(); render();
    };
    if (c === OTHER) askChoice("Supprimer les produits de « Autre » ?", null, ["", gone], "Supprimer " + what, run);
    else askChoice(`Supprimer la catégorie « ${c} » ?`, ["Seulement la catégorie", (n > 1 ? `Les ${n} produits restent et passent` : "Le produit reste et passe") + " dans « Autre »."], [`La catégorie et ${what}`, gone], "Supprimer", run);
  }
  // 2.7.7 : l'étiquette d'une section ne se supprime pas ; seulement toutes ses listes
  function deleteSection(k) {
    const xs = lists().filter(l => l.kindKey === k && !isArch(l.id)), n = xs.length, K = KINDS.find(x => x[0] === k), w = k === "note" ? "note" : "liste";
    const shared = xs.filter(isShared), alone = xs.filter(l => !isShared(l));
    const what = n > 1 ? `les ${n} ${w}s` : `la ${w}`;
    const text = [`L’étiquette ${K[2]} reste.`, xs.map(displayName).join(", ") + (n > 1 ? " : à la corbeille, restaurables." : " : à la corbeille, restaurable.")].join("\n");
    askChoice(`Supprimer ${what}${K[2] === "Notes" ? "" : " " + K[2]} ?`, null, ["", text], "Supprimer " + what, () => { xs.forEach(l => trashList(l.id)); render(); });
  }
  function deleteGroup(g) {
    const inside = lists().filter(l => groupOf(l.id) === g), n = inside.length;
    const w = n && inside.every(l => l.kindKey === "note") ? "note" : "liste";
    const shared = inside.filter(isShared), alone = inside.filter(l => !isShared(l));
    const drop = () => {
      const l = JSON.parse(JSON.stringify(lay()));
      const freed = Object.keys(l.groupOf).filter(k => l.groupOf[k] === g);
      l.groups = l.groups.filter(x => x !== g); freed.forEach(k => delete l.groupOf[k]); l.closed = l.closed.filter(x => x !== g);
      LU.setLay(l); return freed;
    };
    if (!n) return askChoice(`Supprimer le groupe « ${g} » ?`, null, ["", "Ce groupe est vide."], "Supprimer", () => { drop(); render(); });
    const all = inside.map(displayName).join(", ") + (n > 1 ? " : à la corbeille, restaurables." : " : à la corbeille, restaurable.");
    askChoice(`Supprimer le groupe « ${g} » ?`, ["Seulement le groupe", inside.map(displayName).join(", ") + " : " + (w === "note" ? `${n > 1 ? "restent" : "reste"}, dans « Principales ».` : inside.some(l => l.isNote) ? "restent, hors groupe (notes : dans « Principales »)." : `${n > 1 ? "restent" : "reste"}, hors groupe.`)],
      ["Le groupe et " + (n > 1 ? `ses ${n} ${w}s` : `sa ${w}`), all], "Supprimer", withAll => {
        if (withAll) { inside.forEach(l => trashList(l.id)); drop(); render(); } else { flashIds(drop()); render(); }
      });
  }
  // « + Groupe » : tous les groupes (corbeille), ranger des listes dans un nouveau groupe
  function groupsDialog() {
    const ls = arranged(lists()).filter(l => !isArch(l.id));
    let pick = new Set();
    const d = dialog(`<div class="dh"><h2>Groupes</h2><button class="icon-del" data-x="cancel" aria-label="Fermer">${ic("x", "#4a5370", 24)}</button></div>
      <div id="glist"></div>
      <label>Nouveau groupe<input type="text" id="gn" maxlength="60" placeholder="Vacances"></label>
      <div style="font-size:13px;color:#5d6680">Listes à y ranger</div><div class="chips" id="gl">${ls.map(l => `<button data-l="${l.id}" translate="no">${esc(displayName(l))}</button>`).join("")}</div>
      <div class="acts"><span class="grow"></span><button class="btn-grad" data-x="ok">Créer</button></div>`);
    const drawG = () => { d.querySelector("#glist").innerHTML = listGroups().map(g => `<div class="gline">${ic("folder", BLUE, 18)}<span>${esc(g)} · ${ls.filter(l => groupOf(l.id) === g).length}</span><button class="icon-del" data-del="${esc(g)}" aria-label="Supprimer le groupe ${esc(g)}">${ic("del", "#b42318", 24)}</button></div>`).join(""); };
    drawG(); capInput(d.querySelector("#gn"));
    d.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.l) { pick.has(b.dataset.l) ? pick.delete(b.dataset.l) : pick.add(b.dataset.l); b.classList.toggle("on"); }
      if (b.dataset.del) { close(); deleteGroup(b.dataset.del); }
      if (b.dataset.x === "cancel") close();
      if (b.dataset.x === "ok") {
        const g = cap(d.querySelector("#gn").value.trim()); if (!g) return;
        const l = JSON.parse(JSON.stringify(lay())); if (!l.groups.includes(g)) l.groups.push(g); pick.forEach(id => l.groupOf[id] = g);
        LU.setLay(l); close(); render();
      }
    });
  }
  // magasin d'une Shopping list (op « store », partagé avec les participants)
  function storeField(v) {
    return `<label>Magasin<input type="text" id="store" list="stores" maxlength="60" value="${esc(v || "")}"></label>
      <datalist id="stores">${[...new Set([...knownStores(), ...STORES.map(c => c.name)])].map(n => `<option value="${esc(n)}">`).join("")}</datalist><div id="storehint"></div>`;
  }
  function storeHint(d) {
    const inp = d.querySelector("#store"), h = d.querySelector("#storehint"); if (!inp || !h) return;
    const up = () => { const cs = cardsOn() ? cardsFor(inp.value.trim()) : []; h.innerHTML = cs.length ? `<div class="hint">${ic("card", BLUE, 18)}Carte ${esc(cs[0].store)} reliée</div>` : ""; };
    inp.addEventListener("input", up); up(); capInput(inp);
  }
  function storeDialog(st) {
    const d = dialog(`<h2>Magasin</h2>${storeField(st.store)}<div class="acts"><button class="btn-line" data-x="cancel">Annuler</button><button class="btn-grad" data-x="ok">OK</button></div>`);
    storeHint(d);
    d.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.x === "cancel") close(); if (b.dataset.x === "ok") { LU.setStore(st.id, d.querySelector("#store").value); close(); render(); } });
  }

  // ------------------------------------------------------------ fenêtre par-dessus une autre (scanner, choix)
  function overlay(html, cls) {
    const v = document.createElement("div"); v.className = "veil top2";
    v.innerHTML = `<div class="dlg ${cls || ""}" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(v);
    const dlg = v.querySelector(".dlg");
    dlg.close = () => { if (dlg.onclose) dlg.onclose(); v.remove(); };
    v.addEventListener("mousedown", e => { if (e.target === v) dlg.close(); });
    return topActs(dlg);
  }
  // 2.6.1 : fenêtres ListUp à la place des fenêtres grises du navigateur (confirm / prompt)
  function askConfirm(title, text, yes, onYes, red = true) {
    const d = overlay(`<h2>${esc(title)}</h2>${text ? `<div class="muted">${esc(text)}</div>` : ""}
      <div class="acts"><button class="btn-line" data-x="no">Annuler</button><button class="${red ? "btn-red" : "btn-grad"}" data-x="ok">${esc(yes)}</button></div>`, "keepacts");
    d.addEventListener("click", e => { const b = e.target.closest("[data-x]"); if (!b) return; d.close(); if (b.dataset.x === "ok") onYes(); });
    d.querySelector("[data-x='ok']").focus();
  }
  function askText(title, value, yes, onOk) {
    const d = overlay(`<h2>${esc(title)}</h2><input type="text" id="at" maxlength="80">
      <div class="acts"><button class="btn-line" data-x="no">Annuler</button><button class="btn-grad" data-x="ok">${esc(yes)}</button></div>`);
    const i = d.querySelector("#at"); i.value = value || ""; capInput(i); i.focus(); i.select();
    const go = () => { const v = i.value.trim(); if (!v) return; d.close(); onOk(cap(v)); };
    d.addEventListener("click", e => { const b = e.target.closest("[data-x]"); if (!b) return; if (b.dataset.x === "ok") go(); else d.close(); });
    i.addEventListener("keydown", e => { if (e.key === "Enter") go(); if (e.key === "Escape") d.close(); });
  }
  // ---------- verrou des notes (2.7.4), comme data/NoteLock.kt : empreinte du code rangée avec les couleurs (clé « lock:liste »)
  function lockHash(id, code) { const t = "listup-lock:" + id + ":" + code; let h = 0x811C9DC5 | 0; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h & 0x7fffffff) || 1; }
  const isLocked = id => !!LU.colOf("lock:" + id);
  const lockOk = (id, code) => LU.colOf("lock:" + id) === lockHash(id, code);
  /** Demande le code à 4 chiffres d'une note ; auto : valide dès que le code est bon. */
  function askCode(title, text, yes, check, onOk, red = false, auto = true) {
    const d = overlay(`<div class="dh"><h2>${ic("lock", BLUE, 22)} ${esc(title)}</h2></div>${text ? `<div class="muted">${esc(text)}</div>` : ""}
      <span class="codew"><input type="password" id="code" class="code4" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="Code à 4 chiffres"><button type="button" class="eye" data-eye="code" aria-label="Afficher le code" title="Afficher le code">${ic("eye", BLUE, 22)}</button></span><div class="codeerr" hidden>Code incorrect</div>
      <div class="acts"><button class="btn-line" data-x="no">Annuler</button><button class="${red ? "btn-red" : "btn-grad"}" data-x="ok" disabled>${esc(yes)}</button></div>`);
    const i = d.querySelector("#code"), ok = d.querySelector("[data-x='ok']"), err = d.querySelector(".codeerr");
    const go = () => { if (check(i.value)) { d.close(); onOk(i.value); } else err.hidden = false; };
    i.addEventListener("input", () => { i.value = i.value.replace(/\D/g, "").slice(0, 4); ok.disabled = i.value.length !== 4; err.hidden = !(i.value.length === 4 && !check(i.value)); if (auto && i.value.length === 4 && check(i.value)) go(); });
    i.addEventListener("keydown", e => { if (e.key === "Enter" && i.value.length === 4) go(); if (e.key === "Escape") d.close(); });
    d.addEventListener("click", e => { const b = e.target.closest("[data-x]"); if (!b) return; if (b.dataset.x === "ok") go(); else d.close(); });
    i.focus();
  }
  /** Choisir le code d'une note (deux fois). */
  function lockDialog(id, name) {
    const d = overlay(`<div class="dh"><h2>${ic("lock", BLUE, 22)} Verrouiller « ${esc(name)} »</h2></div>
      <div class="muted">Ce code sera demandé pour ouvrir la note sur ce PC et votre téléphone. Gardez-le bien : sans lui, la note ne peut plus être ouverte ici.</div>
      <span class="codew"><input type="password" id="c1" class="code4" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="Code à 4 chiffres"><button type="button" class="eye" data-eye="c1,c2" aria-label="Afficher le code" title="Afficher le code">${ic("eye", BLUE, 22)}</button></span>
      <span class="codew"><input type="password" id="c2" class="code4" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="Le même code, encore"></span><div class="codeerr" hidden>Les deux codes sont différents</div>
      <div class="acts"><button class="btn-line" data-x="no">Annuler</button><button class="btn-grad" data-x="ok" disabled>Verrouiller</button></div>`);
    const a = d.querySelector("#c1"), b = d.querySelector("#c2"), ok = d.querySelector("[data-x='ok']"), err = d.querySelector(".codeerr");
    const upd = () => { [a, b].forEach(x => x.value = x.value.replace(/\D/g, "").slice(0, 4)); ok.disabled = !(a.value.length === 4 && a.value === b.value); err.hidden = !(b.value.length === 4 && a.value !== b.value); };
    a.addEventListener("input", upd); b.addEventListener("input", upd);
    d.addEventListener("click", e => { const x = e.target.closest("[data-x]"); if (!x) return; if (x.dataset.x === "ok") { d.close(); LU.setCol("lock:" + id, lockHash(id, a.value)); render(); } else d.close(); });
    a.focus();
  }
  function showCopy(title, t) {
    const d = overlay(`<div class="dh"><h2>${esc(title)}</h2><button class="icon-del" data-x="x" aria-label="Fermer">${ic("x", "#4a5370", 24)}</button></div><textarea readonly id="ct"></textarea>`);
    const a = d.querySelector("#ct"); a.value = t; a.focus(); a.select();
    d.addEventListener("click", e => { if (e.target.closest("[data-x='x']")) d.close(); });
  }

  // ------------------------------------------------------------ scanner par la webcam (ZXing, chargé à la demande)
  let zx = null;
  function loadZxing() {
    if (window.ZXing) return Promise.resolve(window.ZXing);
    if (!zx) zx = new Promise((ok, ko) => { const sc = document.createElement("script"); sc.src = "zxing.min.js?v=" + LU.VERSION; sc.onload = () => ok(window.ZXing); sc.onerror = ko; document.head.appendChild(sc); });
    return zx;
  }
  const ZNAMES = ["AZTEC", "CODABAR", "CODE_39", "CODE_93", "CODE_128", "DATA_MATRIX", "EAN_8", "EAN_13", "ITF", "MAXICODE", "PDF_417", "QR_CODE", "RSS_14", "RSS_EXPANDED", "UPC_A", "UPC_E", "UPC_EAN_EXTENSION"];
  const fmtName = r => { const f = r.getBarcodeFormat(); return typeof f === "number" ? (ZNAMES[f] || "CODE_128") : String(f); };
  /** 2.9.15 : un code n'est gardé qu'après 2 lectures identiques de suite en moins de 1,5 s (évite un mauvais numéro), comme data/ScanTwice.kt. */
  function twice(windowMs = 1500) {
    let last = null;
    return (key, now) => { const same = !!last && last[0] === key && now - last[1] <= windowMs; last = same ? null : [key, now]; return same; };
  }
  /** Ouvre la webcam et rend le premier code lu deux fois de suite : cb(code, format). */
  /** roll (2.7.12, produits) : icône pellicule en bas à gauche de l'image : le code est lu sur une image choisie sur le PC. */
  async function scanCode(title, cb, roll = false, onCancel = null) {
    const d = overlay(`<div class="dh"><h2>${esc(title)}</h2><button class="icon-del" data-x="x" aria-label="Fermer">${ic("x", "#4a5370", 24)}</button></div>
      <div class="cam"><video id="v" playsinline muted></video><div class="aim"></div>${roll ? `<button class="roll" data-x="roll" aria-label="Lire le code sur une image" title="Lire le code sur une image">${ic("img", "#fff", 28)}</button><input type="file" id="rollf" accept="image/*" hidden>` : ""}</div><div class="muted" id="cs">Visez le code-barres avec la webcam${roll ? ", ou choisissez une image" : ""}.</div>`, "scan");
    let reader = null, done = false;
    d.onclose = () => { const was = done; done = true; if (!was && onCancel) onCancel(); try { reader && reader.reset(); } catch {} };
    d.addEventListener("click", e => { if (e.target.closest("[data-x='x']")) d.close(); if (e.target.closest("[data-x='roll']")) d.querySelector("#rollf").click(); });
    if (roll) d.querySelector("#rollf").addEventListener("change", async e => {
      const f = e.target.files[0]; e.target.value = ""; if (!f || done) return;
      const cs = d.querySelector("#cs"); cs.textContent = "Lecture de l’image…";
      const r = await readImageCode(f);
      if (done) return;
      if (r && /^(EAN_13|EAN_8|UPC_A|UPC_E)$/.test(r.format)) { done = true; d.close(); cb(r.code, r.format); }
      else cs.textContent = "Aucun code-barres lu sur cette image. Visez le code-barres avec la webcam, ou choisissez une autre image.";
    });
    try {
      const Z = await loadZxing();
      reader = new Z.BrowserMultiFormatReader(null, 150); // 150 ms entre deux lectures (500 par défaut)
      const ok = twice();
      await reader.decodeFromConstraints({ video: { facingMode: "environment" } }, d.querySelector("#v"), (r) => {
        if (!r || done) return;
        const code = r.getText(), f = fmtName(r); if (!ok(f + " " + code, Date.now())) return;
        done = true; d.close(); cb(code, f);
      });
    } catch (e) {
      const cs = d.querySelector("#cs"); if (cs) cs.textContent = "Webcam indisponible (refusée, absente ou bloquée par le PC).";
    }
  }
  /** Lit un code-barres sur une image (fichier) : {code, format} ou null. */
  async function readImageCode(file) {
    try {
      const Z = await loadZxing(), url = URL.createObjectURL(file);
      const hints = new Map(); hints.set(Z.DecodeHintType.TRY_HARDER, true);
      const r = await new Z.BrowserMultiFormatReader(hints).decodeFromImageUrl(url);
      URL.revokeObjectURL(url);
      return r ? { code: r.getText(), format: fmtName(r) } : null;
    } catch { return null; }
  }

  // produits (comme ProductLookup.kt, 2.7.11) : Open Food/Beauty/Pet Food/Products Facts = UNE seule base,
  // donc UNE demande par scan (15 lectures/min autorisées), nouvel essai si saturé ; UPCitemdb seulement si rien.
  const OFF = "Open Food Facts", UPC = "UPCitemdb";
  const BASE_TITLE = { [OFF]: "Open Food Facts (aliments, beauté, animaux, objets)", [UPC]: UPC };
  const ANSWER = { found: "trouvé", unknown: "inconnu", empty: "fiche sans nom", busy: "serveur saturé", limit: "limite du jour atteinte", offline: "pas de réseau", error: "ne répond pas", skipped: "pas nécessaire" };
  const OFF_FIELDS = "product_type,lang,product_name_fr,product_name,generic_name_fr,generic_name,product_name_en,generic_name_en,abbreviated_product_name_fr,abbreviated_product_name_en,abbreviated_product_name,brands,quantity,categories_tags";
  // 2.8.3 : nom dans la langue de l'appli d'abord (anglais si l'appli est en anglais), l'autre en dernier
  const OFF_NAMES = { fr: ["product_name_fr", "product_name", "generic_name_fr", "generic_name", "product_name_en", "abbreviated_product_name_fr", "abbreviated_product_name"],
    en: ["product_name_en", "generic_name_en", "abbreviated_product_name_en", "product_name", "generic_name", "abbreviated_product_name", "product_name_fr", "generic_name_fr", "abbreviated_product_name_fr"] };
  const offKey = (p, lg) => OFF_NAMES[lg].find(k => String(p[k] || "").trim());
  function offInLang(j, lg) { const p = j && j.product, k = p && offKey(p, lg); return !!k && (k.endsWith("_" + lg) || (!/_(fr|en)$/.test(k) && p.lang === lg)); }
  function parseQty(s) {
    const all = [...String(s || "").matchAll(/(\d+(?:[.,]\d+)?)\s*(kg|g|mg|l|cl|ml|dl)\b/gi)]; const m = all.pop(); if (!m) return [1, "piece"];
    const n = parseFloat(m[1].replace(",", ".")); if (!(n > 0)) return [1, "piece"];
    return ({ kg: [n, "kg"], g: [n / 1000, "kg"], mg: [n / 1e6, "kg"], l: [n, "l"], dl: [n / 10, "l"], cl: [n / 100, "l"], ml: [n / 1000, "l"] })[m[2].toLowerCase()];
  }
  function upcEtoA(e) {
    if (!/^\d{8}$/.test(e)) return null; const s = e[0], m = e.slice(1, 7);
    const body = "012".includes(m[5]) ? m[0] + m[1] + m[5] + "0000" + m[2] + m[3] + m[4] : m[5] === "3" ? m.slice(0, 3) + "00000" + m[3] + m[4] : m[5] === "4" ? m.slice(0, 4) + "00000" + m[4] : m.slice(0, 5) + "0000" + m[5];
    const a = s + body + e[7]; return eanOk(a) ? a : null;
  }
  async function getJson(url) {
    try { const r = await fetch(url, { headers: { Accept: "application/json" } }); let j = null; try { j = await r.json(); } catch {} return { code: r.status, j }; }
    catch { return { code: navigator.onLine === false ? -1 : 0, j: null }; } // 0 : refusé par le navigateur ou le PC
  }
  function offProduct(code, j, lg) {
    const p = j && j.product; if (!p) return null;
    const brand = String(p.brands || "").split(",")[0].trim();
    const k = offKey(p, lg), name = (k && String(p[k]).trim()) || brand;
    if (!name) return null;
    const label = ({ beauty: "Open Beauty Facts", petfood: "Open Pet Food Facts", product: "Open Products Facts" })[p.product_type] || OFF;
    const [q, u] = parseQty(p.quantity);
    return { code, name, brand: name === brand ? "" : brand, qty: q, unit: u, source: label };
  }
  async function lookup(code, onBase) {
    code = String(code).trim().replace(/\D/g, "") || String(code).trim();
    const known = lists().map(l => l.products[code]).find(Boolean);
    const lg = lang() === "en" ? "en" : "fr";
    const url = `https://world.openfoodfacts.org/api/v3/product/${encodeURIComponent(code)}?product_type=all&lc=${lg}&fields=${OFF_FIELDS}`;
    let r = await getJson(url);
    if (r.code === 429 || r.code === 503) { await new Promise(ok => setTimeout(ok, 2500)); r = await getJson(url); }
    const off = r.code === 200 ? offProduct(code, r.j, lg) : null;
    const offA = r.code === 200 ? (off ? "found" : "empty") : r.code === 404 ? "unknown" : (r.code === 429 || r.code === 503) ? "busy" : r.code === -1 ? "offline" : "error";
    onBase(OFF, offA, off);
    let upc = null;
    // en anglais, UPCitemdb (base américaine) est aussi consultée si Open Food Facts n'a pas de nom anglais
    if (off && (lg !== "en" || offInLang(r.j, lg))) onBase(UPC, "skipped", null);
    else {
      const u = await getJson(`https://api.upcitemdb.com/prod/trial/lookup?upc=${encodeURIComponent(code)}`);
      const it = u.code === 200 && u.j && u.j.items && u.j.items[0]; const t = it && String(it.title || "").trim();
      upc = t ? (([q, un]) => ({ code, name: t, brand: String(it.brand || "").trim(), qty: q, unit: un, source: UPC }))(parseQty(it.size)) : null;
      onBase(UPC, upc ? "found" : (u.code === 200 || u.code === 404 || u.code === 400) ? "unknown" : u.code === 429 ? "limit" : u.code === 503 ? "busy" : u.code === -1 ? "offline" : "error", upc);
    }
    const found = [known && Object.assign({}, known, { source: (known.source || "") + " (déjà scanné)" }), off, upc].filter(Boolean);
    const seen = new Set(); return { found: found.filter(p => { const k = (p.name.trim() + "|" + p.brand.trim()).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }), offA };
  }
  /** Scanner un produit : code → bases → choix à confirmer → cb(produit) ; « retour à la saisie manuelle » partout. */
  /** confirm (2.9.19, scan depuis une fiche déjà remplie) : même un code déjà connu est à valider ; un refus ne change rien. */
  function scanProduct(cb, onCancel, confirm) {
    scanCode("Scanner un code-barres", async (code0, fmt) => {
      const code = fmt === "UPC_E" ? (upcEtoA(code0) || code0) : code0; // UPC-E déplié en UPC-A (2.7.11)
      // 2.8.0 : code déjà scanné et fiche remplie : rappelée sans aucun appel en ligne
      const known = recallByCode(code) || (code !== code0 && recallByCode(code0));
      if (known && !confirm) return cb(Object.assign({ code }, known));
      const d = overlay("");
      d.addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        if (b.dataset.x === "retry") run();
        if (b.dataset.i) { d.close(); cb(Object.assign({ code }, found[+b.dataset.i])); }
        if (b.dataset.x === "manual") { d.close(); if (!found.length && (ended || !confirm)) cb({ code, name: "", brand: "", qty: 1, unit: "piece", source: "saisie" }); }
      });
      let found = [], ended = false;
      const label = p => [firstLine(MD.plain(p.brand || "")), formatQty(p.qty, p.unit, p.pack), p.source === "fiche" ? "déjà scanné" : p.source].filter(Boolean).join(" · ");
      async function run() {
        found = []; ended = false;
        if (known) { found = [known]; ended = true; return choice({}); }
        d.innerHTML = `<h2>Recherche du code ${esc(code)}</h2><div id="bs">${[OFF, UPC].map(b => `<div class="bline" data-b="${esc(b)}"><span>${esc(BASE_TITLE[b])}</span><small>en cours</small></div>`).join("")}</div>
          <div class="acts"><button class="btn-line" data-x="manual">Retour à la saisie manuelle</button></div>`;
        const res = await lookup(code, (b, a) => { const el = d.querySelector(`[data-b="${CSS.escape(b)}"] small`); if (el) el.textContent = ANSWER[a]; });
        if (!document.body.contains(d)) return;
        found = res.found; ended = true;
        choice(res);
      }
      function choice(res) {
        const noAnswer = !found.length && ["busy", "offline", "error"].includes(res.offA);
        d.innerHTML = `<h2>${found.length ? (found.length > 1 ? "Quel produit ?" : "Est-ce ce produit ?") : noAnswer ? "Pas de réponse" : "Produit inconnu"}</h2>
          ${found.map((p, i) => `<button class="pick" data-i="${i}"><b>${esc(p.name)}</b><small>${esc(label(p))}</small></button>`).join("")}
          ${found.length ? "" : noAnswer ? `<div class="muted">Les bases n’ont pas pu répondre (Open Food Facts : ${esc(ANSWER[res.offA])}). Réessayez dans un moment ou saisissez le produit.</div>`
            : `<div class="muted">Aucune base ne connaît ce code. Saisissez le produit : il sera retenu pour la prochaine fois.</div>`}
          <div class="acts">${noAnswer ? `<button class="btn-line" data-x="retry">Réessayer</button>` : ""}<button class="btn-line" data-x="manual">${found.length ? "Retour à la saisie manuelle" : "Saisir à la main"}</button></div>`;
      }
      run();
    }, true, onCancel);
  }

  // ------------------------------------------------------------ Mes cartes (comme ui/Cards.kt)
  const CARD_COLORS = [0xFF1F6FD1, 0xFFC0262D, 0xFFE0A100, 0xFF0E8A6A, 0xFF6A4BC8, 0xFFE8730C, 0xFF333A4D];
  const cardColor = c => "#" + ("000000" + ((Number(c.color) || CARD_COLORS[0]) % 0x1000000).toString(16)).slice(-6);
  const newCardId = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)).replace(/-/g, "").slice(0, 12);
  function eanOk(c) { const d = [...c].map(Number), last = d.pop(); let s = 0; d.reverse().forEach((v, i) => s += i % 2 === 0 ? v * 3 : v); return (10 - s % 10) % 10 === last; }
  function guessFormat(code) { const c = String(code).replace(/\s/g, ""); if (/^\d+$/.test(c)) { if (c.length === 13 && eanOk(c)) return "EAN_13"; if (c.length === 8 && eanOk(c)) return "EAN_8"; if (c.length === 12 && eanOk(c)) return "UPC_A"; } return "CODE_128"; }
  function pretty(code, f) { if (f === "EAN_13" && code.length === 13) return code[0] + " " + code.slice(1, 7) + " " + code.slice(7); if (f === "EAN_8" && code.length === 8) return code.slice(0, 4) + " " + code.slice(4); if (code.length > 8 && /^\d+$/.test(code)) return code.match(/.{1,4}/g).join(" "); return code; }
  // code-barres redessiné (JsBarcode pour les codes à barres, qrcode.js pour le QR code)
  const JSB = { EAN_13: "EAN13", EAN_8: "EAN8", UPC_A: "UPC", UPC_E: "UPCE", CODE_128: "CODE128", CODE_39: "CODE39", ITF: "ITF", CODABAR: "codabar" };
  function barcodeHtml(c, big) {
    if (!c.code) return "";
    if (c.format === "QR_CODE") { try { const q = qrcode(0, "M"); q.addData(c.code); q.make(); return `<div class="bc qr">${q.createSvgTag({ cellSize: big ? 8 : 5, margin: 2, scalable: true })}</div>`; } catch { return ""; } }
    if (!JSB[c.format] || !window.JsBarcode) return `<div class="bc none">Code ${esc(c.format.replace(/_/g, "-"))} : montrez le numéro.</div>`;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    try { JsBarcode(svg, c.code, { format: JSB[c.format], displayValue: false, margin: 8, height: big ? 140 : 80, width: big ? 3 : 2 }); } catch { try { JsBarcode(svg, c.code, { format: "CODE128", displayValue: false, margin: 8, height: big ? 140 : 80 }); } catch { return ""; } }
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    return `<div class="bc">${svg.outerHTML}</div>`;
  }
  // texte partagé (comme Cards.shareText) : lisible + lien qui ajoute les cartes dans ListUp
  function b64u(str) { const b = new TextEncoder().encode(str); let s = ""; b.forEach(x => s += String.fromCharCode(x)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function unb64u(f) { let s = f.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; const bin = atob(s); return new TextDecoder().decode(Uint8Array.from(bin, ch => ch.charCodeAt(0))); }
  function cardsShareText(cs, withPay) {
    const text = cs.map(c => `💳 Carte de fidélité ${c.store}` + (c.code ? `\nNuméro : ${c.code}\nCode-barres : ${c.format.replace(/_/g, "-")}` : "") + (withPay && c.pay ? `\nCode de paiement : ${c.pay}` : "")).join("\n\n").split("\n").map(tr).join("\n");
    const wc = cs.filter(c => c.code); if (!wc.length) return text;
    // aspect transmis avec la carte (2.7.2) : couleur, style de l'enseigne, site trouvé
    const a = wc.map(c => Object.assign({ s: c.store, n: c.code, f: c.format, c: Number(c.color) }, withPay && c.pay ? { p: c.pay } : {}, c.brand ? { b: 1 } : {}, c.dom ? { d: c.dom } : {}));
    return text + "\n\n" + tr(wc.length > 1 ? "Ajouter ces cartes à ListUp : " : "Ajouter la carte à ListUp : ") + "https://bluewhiteflag.github.io/carte#" + b64u(JSON.stringify(a));
  }
  async function shareTextOut(t) {
    if (navigator.share) { try { await navigator.share({ title: "ListUp", text: t }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(t); toast("Copié : collez-le dans un mail ou un message."); } catch { showCopy("Copiez ce texte", t); }
  }
  // cartes reçues (page « carte » ou texte collé) : à confirmer, sans doublon
  function parseCardLink(text) {
    const m = /carte#([A-Za-z0-9_-]+)/.exec(text || ""); if (!m) return null;
    try { const a = JSON.parse(unb64u(m[1])); const out = a.filter(o => o && o.n).map((o, i) => ({ id: newCardId(), store: String(o.s || "").slice(0, 60), code: String(o.n).slice(0, 80), format: String(o.f || "CODE_128").slice(0, 20), color: Number(o.c) || CARD_COLORS[i % 7], photo: false, pay: String(o.p || "").replace(/\D/g, "").slice(0, 12), brand: o.b === 1, dom: String(o.d || "").replace(/[^A-Za-z0-9.-]/g, "").slice(0, 60) })); return out.length ? out : null; } catch { return null; }
  }
  // 2.7.2 : même magasin + même numéro → seul l'aspect est à reprendre ; numéro absent → carte à ajouter ; chaque section se coche d'un coup ou carte par carte
  const sameAspect = (a, b) => Number(a.color) === Number(b.color) && !!a.brand === !!b.brand && (a.dom || "") === (b.dom || "");
  const mineOf = c => S().cards.list.find(x => x.code === c.code && sameStore(x.store, c.store));
  const cardsAllKnown = cs => cs.every(c => { const m = mineOf(c); return m && sameAspect(m, c); });
  const miniCard = c => { const dom = cardDomain(c), lc = lightC(c.color) ? "lightc" : "";
    return c.brand && dom ? `<span class="cmini brand ${lc}" style="background:${cardColor(c)}"><small>${esc(c.store)}</small>${domainLogo(dom, 26, initials(c.store || "?"), cardColor(c))}</span>` : `<span class="cmini ${lc}" style="background:${cardColor(c)}"><b>${esc(c.store || "Carte")}</b></span>`; };
  function receiveCards(cs) {
    const aspect = [], add = [];
    cs.forEach(c => { const m = mineOf(c); if (!m) add.push(c); else if (!sameAspect(m, c)) aspect.push([m, c]); });
    if (!aspect.length && !add.length) { toast("Déjà dans Mes cartes."); return; }
    const head = (k, t, n) => `<label class="rhead"><input type="checkbox" data-sec="${k}" checked><b>${t}</b><span data-cnt="${k}">${n}/${n}</span></label>`;
    const d = overlay(`<h2>${cs.length > 1 ? `${cs.length} cartes reçues` : "Carte reçue"}</h2>
      ${aspect.length ? head("a", "Même numéro : aspect à reprendre", aspect.length) + aspect.map(([m, c], i) => `<label class="rrow"><input type="checkbox" data-k="a" data-i="${i}" checked>${miniCard(m)}${ic("right", "#5d6680", 16)}${miniCard(c)}</label>`).join("") : ""}
      ${add.length ? head("b", "Cartes à ajouter", add.length) + add.map((c, i) => { const sub = [S().cards.list.some(x => sameStore(x.store, c.store)) ? "autre numéro que la vôtre" : "", c.pay ? "avec code de paiement" : ""].filter(Boolean).join(" · ");
        return `<label class="rrow"><input type="checkbox" data-k="b" data-i="${i}" checked>${miniCard(c)}<span class="rtx"><b>${esc(c.store || "Carte")} · …${esc(c.code.slice(-4))}</b>${sub ? `<small>${sub}</small>` : ""}</span></label>`; }).join("") : ""}
      <div class="acts"><button class="btn-line" data-x="no">Annuler</button><button class="btn-grad" data-x="ok">Intégrer ${aspect.length + add.length}</button></div>`);
    d.classList.add("recvdlg");
    const sync = () => {
      let n = 0;
      for (const k of ["a", "b"]) {
        const boxes = [...d.querySelectorAll(`input[data-k="${k}"]`)], on = boxes.filter(x => x.checked).length, h = d.querySelector(`input[data-sec="${k}"]`);
        if (h) { h.checked = on === boxes.length; h.indeterminate = on > 0 && on < boxes.length; d.querySelector(`[data-cnt="${k}"]`).textContent = `${on}/${boxes.length}`; }
        n += on;
      }
      const ok = d.querySelector('[data-x="ok"]'); ok.title = `Intégrer ${n}`; ok.disabled = n === 0;
    };
    d.addEventListener("change", e => {
      const t = e.target; if (t.dataset.sec) d.querySelectorAll(`input[data-k="${t.dataset.sec}"]`).forEach(x => x.checked = t.checked);
      sync();
    });
    d.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.x === "ok") {
        const on = k => [...d.querySelectorAll(`input[data-k="${k}"]`)].filter(x => x.checked).map(x => +x.dataset.i);
        const ia = on("a"), ib = on("b");
        ia.forEach(i => { const [m, c] = aspect[i], cur = S().cards.list.find(x => x.id === m.id); if (cur) LU.cardPut(Object.assign({}, cur, { color: c.color, brand: !!c.brand, dom: c.dom || "" })); });
        const room = LU.cardsRoom(), ok = ib.slice(0, room); // ListUp Pro : 2 cartes au plus en gratuit
        ok.forEach(i => LU.cardPut(add[i]));
        const msg = [ok.length ? (ok.length === 1 ? "1 carte ajoutée" : `${ok.length} cartes ajoutées`) : "", ia.length ? (ia.length === 1 ? "1 carte mise à jour" : `${ia.length} cartes mises à jour`) : ""].filter(Boolean).join(", ");
        if (msg) toast(msg + ".");
        if (ib.length > room) { d.close(); render(); limitDialog("cards"); return; }
      }
      if (b.dataset.x === "ok" || b.dataset.x === "no") { d.close(); render(); }
    });
  }

  let wallet = null; // null = fermé ; {pick:Set|null, pay:bool, detail:id|null}
  function walletView() { wallet = { pick: null, pay: false }; ui.page = "cards"; saveUi(); render(); }
  // 2.7.11 : Mes cartes = page de l'écran principal (partie droite), dessinée dans #wallet par render()
  function drawWallet() {
    const el = document.getElementById("wallet");
    if (!el) return;
    if (!wallet) wallet = { pick: null, pay: false };
    if (!el.dataset.bound) { el.dataset.bound = "1"; el.addEventListener("click", walletClick); el.addEventListener("change", walletChange); }
    const cs = S().cards.list, sel = wallet.pick, q = (wallet.q || "").trim();
    // recherche (comme Cards.kt) : magasin ou numéro ; le numéro entier est montré quand c'est lui qui correspond
    const tile = c => { const on = !sel || sel.has(c.id), dom = cardDomain(c), byCode = q && c.code && !normalize(c.store).includes(normalize(q));
      const sub = byCode ? cardHit(c.code, q) : c.code ? "…" + esc(c.code.slice(-4)) : c.photo ? "Photo" : "", nm = cardHit(c.store || "Carte", q);
      const btn = sel ? `<span class="chk">${on ? ic("check", BLUE, 16) : ""}</span>` : `<button class="ced" data-ed="${c.id}" aria-label="Détail de la carte ${esc(c.store)}">${ic("edit", lightC(c.color) ? "#1b1f2a" : "#fff", 16)}</button>`;
      const lc = lightC(c.color) ? "lightc" : "";
      // style vraie carte : nom du magasin toujours en petit en haut à gauche (2.7.2)
      if (c.brand && dom) return `<div class="ctile brand ${lc} ${on ? "" : "off"}" style="background:${cardColor(c)}" data-c="${c.id}" role="button" tabindex="0"><span class="cname">${cardHit(c.store, q)}</span>${domainLogo(dom, 48, initials(c.store || "?"), cardColor(c))}<span class="cbtn">${btn}</span><small>${sub}</small></div>`;
      return `<div class="ctile ${lc} ${on ? "" : "off"}" style="background:${cardColor(c)}" data-c="${c.id}" role="button" tabindex="0">
      <div class="ct">${findStore(c.store) && findStore(c.store).domain ? storeLogo(c.store, 26) : ""}<b>${nm}</b>${btn}</div>
      <small>${sub}</small></div>`; };
    // tri par usage : « Utilisées régulièrement » (2 passages en caisse en 60 jours) puis « Autres » (A→Z) ; « Autres » se replie
    const [reg, oth] = cardSections(cs), grid = a => `<div class="ctiles">${a.map(tile).join("")}</div>`;
    const hits = q ? cs.filter(c => cardMatches(c, q)) : null;
    const tiles = hits ? (hits.length ? `<div class="muted small"><b style="color:${BLUE}">${hits.length}</b> carte${hits.length > 1 ? "s contiennent" : " contient"} « ${esc(q)} »</div>${grid(hits)}` : `<div class="muted" style="text-align:center;padding:24px 0">Aucune carte ne contient « ${esc(q)} ».</div>`) : reg.length ? `<div class="csec">Utilisées régulièrement <span>${reg.length}</span></div>${grid(reg)}${oth.length ? `<button class="csec fold" data-w="fold">Autres <span>${oth.length}</span>${sel ? "" : ic(wallet.closed ? "chevr" : "down", BLUE, 20)}</button>${wallet.closed && !sel ? "" : grid(oth)}` : ""}` : grid(oth);
    const n = sel ? sel.size : 0;
    el.innerHTML = `<div class="dlg wallet" role="dialog" aria-modal="true">
      <div class="dh">${wallet.search ? `<button class="icon-btn" data-w="qoff" aria-label="Fermer la recherche">${ic("chevl", BLUE)}</button><label class="nsearch" style="max-width:none">${ic("search", BLUE, 22)}<input id="wq" type="search" placeholder="Magasin ou numéro" value="${esc(wallet.q || "")}" autocomplete="off">${wallet.q ? `<button class="icon-del" data-w="qclear" aria-label="Effacer la recherche">${ic("x", "#4a5370", 22)}</button>` : ""}</label>` : sel ? `<button class="icon-del" data-w="cancel" aria-label="Annuler">${ic("x", "#5d6680", 24)}</button><h2 style="flex:1">Cartes à partager</h2>${cs.length ? `<button class="icon-btn" data-w="search" aria-label="Chercher une carte" title="Chercher">${ic("search", BLUE)}</button>` : ""}` : `<h2 style="flex:1">Mes cartes</h2>${cs.length ? `<button class="icon-btn" data-w="search" aria-label="Chercher une carte" title="Chercher">${ic("search", BLUE)}</button>` : ""}${cs.length ? `<button class="icon-btn" data-w="share" aria-label="Partager des cartes" title="Partager">${ic("sharei", BLUE)}</button>` : ""}`}</div>
      ${cs.length ? tiles : `<div class="muted">Aucune carte.</div>`}
      ${sel ? `<div class="sel"><span>${n ? `${n} carte${n > 1 ? "s cochées" : " cochée"}` : "Aucune carte cochée"}</span><button class="lnk" data-w="all">${n === cs.length ? "Tout décocher" : "Tout cocher"}</button></div>
        ${cs.some(c => sel.has(c.id) && c.pay) ? `<label class="cb"><input type="checkbox" id="wpay" ${wallet.pay ? "checked" : ""}> Avec les codes de paiement</label>` : ""}
        <button class="btn-grad big" data-w="go" ${n ? "" : "disabled"}>${n ? `Partager ${n} carte${n > 1 ? "s" : ""}` : "Partager"}</button>` : q ? "" : `
        <div class="sec" style="padding-left:0">AJOUTER UNE CARTE</div>
        <button class="btn-grad big" data-w="scan">${ic("scan", "#fff", 20)} Scanner la carte</button>
        <button class="btn-line wide" data-w="import">${ic("img", BLUE, 20)} Importer une carte</button>
        <div style="display:flex;gap:8px"><button class="btn-line wide" data-w="type">${ic("kbd", BLUE, 20)} Saisir le numéro</button><button class="btn-line wide" data-w="photo">${ic("cam", BLUE, 20)} Photo de la carte</button></div>
        <div class="muted small">${ic("lock", "#5d6680", 16)} Sur votre téléphone et ce PC (chiffré). Envoyées ailleurs seulement si vous les partagez.</div>
        ${cs.length ? `<button class="lnk brandlnk" data-w="brand">${ic("refresh", BLUE, 16)} Mettre à jour logos et couleurs</button>` : ""}`}
      <input type="file" id="wimp" accept="image/*" hidden><input type="file" id="wph" accept="image/*" hidden></div>`;
    const qi = el.querySelector("#wq");
    if (qi) {
      qi.addEventListener("input", () => { wallet.q = qi.value; drawWallet(); });
      qi.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); wallet.search = false; wallet.q = ""; drawWallet(); } });
      qi.focus(); qi.setSelectionRange(qi.value.length, qi.value.length);
    }
  }
  /** Recherche dans Mes cartes (comme Cards.matches) : magasin (accents et majuscules ignorés) ou numéro (espaces ignorés). */
  function cardMatches(c, q) {
    const n = normalize(q); if (!n) return true;
    if (normalize(c.store || "").includes(n)) return true;
    const d = n.replace(/\s/g, "");
    return !!d && (c.code || "").replace(/\s/g, "").toLowerCase().includes(d);
  }
  /** Texte échappé avec le passage cherché surligné. */
  function cardHit(text, q) {
    const n = normalize(q || ""); if (!n) return esc(text);
    const t = [...text].map(ch => normalize(ch)[0] || ch).join("");
    let a = t.indexOf(n), b = a + n.length;
    if (a < 0) {
      const idx = [...text].map((ch, i) => /\s/.test(ch) ? -1 : i).filter(i => i >= 0), d = n.replace(/\s/g, "");
      const k = d ? idx.map(i => t[i]).join("").indexOf(d) : -1;
      if (k < 0) return esc(text);
      a = idx[k]; b = idx[k + d.length - 1] + 1;
    }
    return esc(text.slice(0, a)) + `<mark class="chit">${esc(text.slice(a, b))}</mark>` + esc(text.slice(b));
  }
  function walletClick(e) {
    const t = e.target.closest("[data-w],[data-ed],[data-c]"); if (!t) return;
    const w = t.dataset.w;
    // ListUp Pro : 2 cartes de fidélité au plus en version gratuite
    if (["scan", "import", "type", "photo"].includes(w) && proBlocked("card")) return;
    if (t.dataset.ed) { e.stopPropagation(); cardDetail(t.dataset.ed); return; }
    if (t.dataset.c && !w) { if (wallet.pick) { wallet.pick.has(t.dataset.c) ? wallet.pick.delete(t.dataset.c) : wallet.pick.add(t.dataset.c); drawWallet(); } else cardShow(t.dataset.c); return; }
    if (w === "search") { wallet.search = true; drawWallet(); return; }
    if (w === "qoff") { wallet.search = false; wallet.q = ""; drawWallet(); return; }
    if (w === "qclear") { wallet.q = ""; drawWallet(); return; }
    if (w === "fold") { if (!wallet.pick) { wallet.closed = !wallet.closed; drawWallet(); } return; }
    if (w === "brand") { const f = S().cards.list.map(c => [c, brandFor(c)]).filter(([c, b]) => b && !c.brand); if (f.length) brandDialog(f); else toast("Rien de nouveau trouvé."); return; }
    if (w === "share") { wallet.pick = new Set(); wallet.pay = false; drawWallet(); }
    if (w === "cancel") { wallet.pick = null; drawWallet(); }
    if (w === "all") { const cs = S().cards.list; wallet.pick = wallet.pick.size === cs.length ? new Set() : new Set(cs.map(c => c.id)); drawWallet(); }
    if (w === "go") { const cs = S().cards.list.filter(c => wallet.pick.has(c.id)); if (cs.length) shareTextOut(cardsShareText(cs, wallet.pay)); wallet.pick = null; drawWallet(); }
    if (w === "scan") scanCode("Scanner la carte", (code, f) => cardEdit({ id: newCardId(), store: "", code, format: f, color: CARD_COLORS[S().cards.list.length % 7], photo: false, pay: "" }, true));
    if (w === "type") cardEdit({ id: newCardId(), store: "", code: "", format: "CODE_128", color: CARD_COLORS[S().cards.list.length % 7], photo: false, pay: "" }, true);
    if (w === "import") document.getElementById("wimp").click();
    if (w === "photo") document.getElementById("wph").click();
  }
  async function walletChange(e) {
    const f = e.target.files && e.target.files[0]; if (!f) return; e.target.value = "";
    const id = newCardId(), base = { id, store: "", code: "", format: "CODE_128", color: CARD_COLORS[S().cards.list.length % 7], photo: false, pay: "" };
    if (e.target.id === "wph") { await LU.setCardPhoto(id, f); cardEdit(Object.assign(base, { photo: true }), true, f); return; }
    toast("Lecture de l’image…");
    const r = await readImageCode(f); toastEl.hidden = true;
    if (r) cardEdit(Object.assign(base, { code: r.code, format: r.format }), true, null, "Lu sur l’image : code-barres. Vérifiez le numéro et le magasin.");
    else { await LU.setCardPhoto(id, f); cardEdit(Object.assign(base, { photo: true }), true, f, "Rien de lu sur l’image : saisissez le numéro, ou gardez l’image pour la caisse."); }
  }
  // ---- tri par usage et style « comme la vraie carte » (comme ui/Cards.kt)
  const cardDomain = c => c.dom || (findStore(c.store) || {}).domain || "";
  // passages en caisse comptés : 60 derniers jours, et seulement après un désépinglage (2.7.9, comme Cards.kt)
  const cardUses = (c, t = Date.now()) => (c.uses || []).filter(x => t - x < 60 * 86400000 && (!(c.pin < 0) || x > -c.pin)).length;
  /** « Utilisées régulièrement » : épinglée, ou montrée 2 fois en 60 jours. */
  const cardRegular = c => c.pin > 0 || cardUses(c) >= 2;
  function cardSections(cs) {
    const n = c => cardUses(c), byName = (a, b) => snorm(a.store).localeCompare(snorm(b.store), "fr");
    return [cs.filter(cardRegular).sort((a, b) => n(b) - n(a) || byName(a, b)), cs.filter(c => !cardRegular(c)).sort(byName)];
  }
  // Le navigateur ne peut lire ni la page d'un autre site ni les couleurs d'une image d'un autre site :
  // le PC prend le logo du site et la couleur de la liste d'enseignes ; le téléphone, lui, lit la couleur du site.
  const defCardColor = store => { const s = findStore(store); return s ? 0xFF000000 + parseInt(s.color.slice(1), 16) : CARD_COLORS[0]; };
  function brandFor(c) { const s = findStore(c.store); return s && s.domain ? { domain: s.domain, color: 0xFF000000 + parseInt(s.color.slice(1), 16) } : null; }
  function brandDialog(found) {
    const one = found.length === 1, mini = (c, b) => b ? `<span class="cmini" style="background:${cardColor({ color: b.color })}">${domainLogo(b.domain, 34, initials(c.store || "?"), cardColor({ color: b.color }))}</span>` : `<span class="cmini" style="background:${cardColor(c)}"><b>${esc(c.store || "Carte")}</b></span>`;
    const d = overlay(`<h2>${one ? `Style ${esc(found[0][0].store)} trouvé` : `${found.length} cartes au style de leur enseigne ?`}</h2>
      <div class="muted small">${one ? `Logo et couleur de ${esc(found[0][1].domain)}` : "Logos et couleurs des enseignes"}</div>
      ${found.map(([c, b], i) => `<label class="brow">${one ? "" : `<input type="checkbox" data-i="${i}" checked>`}${mini(c)}${ic("arrow", "#5d6680", 18)}${mini(c, b)}</label>`).join("")}
      <div class="acts"><button class="btn-line" data-x="no">${one ? "Garder" : "Annuler"}</button><button class="btn-grad" data-x="ok">${one ? "Mettre à jour" : `Mettre à jour ${found.length}`}</button></div>`);
    const count = () => d.querySelectorAll("input[data-i]:checked").length;
    d.addEventListener("change", () => { const ok = d.querySelector('[data-x="ok"]'), n = count(); ok.title = `Mettre à jour ${n}`; ok.disabled = !n; });
    d.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.x === "ok") found.forEach(([c, br], i) => { const box = d.querySelector(`input[data-i="${i}"]`); if (one || (box && box.checked)) { const cur = S().cards.list.find(x => x.id === c.id); if (cur) LU.cardPut(Object.assign({}, cur, { brand: true, color: br.color, dom: "" })); } });
      d.close(); drawWallet(); render();
    });
  }
  // fiche d'une carte : magasin, numéro, code de paiement, couleur ; supprimer
  function cardEdit(c, isNew, photo, note) {
    let color = Number(c.color) || CARD_COLORS[0], picked = false, pin = c.pin || 0;
    const pinBtn = () => { const on = cardRegular(Object.assign({}, c, { pin })); return `<button class="icon-del" data-x="pin" aria-label="${on ? "Désépingler (descendre dans Autres)" : "Épingler dans Utilisées régulièrement"}" title="${on ? "Désépingler" : "Épingler"}">${ic(on ? "pin" : "pinoff", BLUE, 24)}</button>`; };
    const d = overlay(`<div class="dh"><h2>Carte de fidélité</h2>${pinBtn()}${isNew ? "" : `<button class="icon-del" data-x="del" aria-label="Supprimer la carte">${ic("del", "#b42318", 24)}</button>`}</div>
      ${note ? `<div class="hint">${esc(note)}</div>` : ""}
      ${storeField(titleOf(c.store))}
      <label>Numéro<input type="text" id="cn" value="${esc(c.code)}" maxlength="80"></label>
      <label>Code de paiement (facultatif)<input type="text" id="cp" value="${esc(c.pay || "")}" inputmode="numeric" maxlength="12" placeholder="Chiffres seulement"></label>
      <div class="ccolor"><span>Couleur</span><button class="colbtn" data-x="color" aria-label="Couleur" title="Couleur"><i style="background:${swatch(color)}"></i></button></div>
      <div class="acts"><span class="grow"></span><button class="btn-line" data-x="cancel">Annuler</button><button class="btn-grad" data-x="ok">Enregistrer</button></div>`);
    storeHint(d);
    d.querySelector("#cp").addEventListener("input", e => e.target.value = e.target.value.replace(/\D/g, "").slice(0, 12));
    d.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      // palette de 48 + Blanc + Aucune (= couleur de l'enseigne, sinon bleu des cartes) (2.7.2)
      if (b.dataset.x === "color") { const def = defCardColor(d.querySelector("#store").value); colorDialog("Couleur de la carte", color === def ? null : color, k => { color = k || def; picked = true; b.querySelector("i").setAttribute("style", "background:" + swatch(color)); }, true); }
      // épingler = monter dans « Utilisées régulièrement », désépingler = descendre (2.7.9)
      if (b.dataset.x === "pin") { pin = cardRegular(Object.assign({}, c, { pin })) ? -Date.now() : Date.now(); b.outerHTML = pinBtn(); return; }
      if (b.dataset.x === "cancel") { if (isNew && c.photo) LU.cardDelete(c.id); d.close(); }
      if (b.dataset.x === "del") askConfirm(`Supprimer la carte ${c.store} ?`, "", "Supprimer", () => { LU.cardDelete(c.id); d.close(); drawWallet(); });
      if (b.dataset.x === "ok") {
        const typed = d.querySelector("#store").value.trim(), store = typed || tr("Sans titre"), code = d.querySelector("#cn").value.trim();
        if (!typed && !code && !c.photo && !d.querySelector("#cp").value) return; // 3.0.0 : une fiche incomplète s'enregistre, pas une fiche vide
        const format = code === c.code && c.code ? c.format : guessFormat(code);
        const changed = isNew || !sameStore(store, c.store);
        // magasin changé, couleur pas choisie ici : la couleur suit la nouvelle enseigne (2.7.2)
        if (changed && !picked && findStore(store)) color = defCardColor(store);
        let saved = LU.cardPut(Object.assign({}, c, { store, code, format, color, pin, pay: d.querySelector("#cp").value }, changed ? { brand: false, dom: "" } : {}));
        d.close();
        const b = changed && brandFor(saved);
        // la carte avait déjà le style de son enseigne : le logo de la nouvelle enseigne est mis directement (2.7.2)
        if (b && c.brand && !isNew) { saved = LU.cardPut(Object.assign({}, saved, { brand: true, color: b.color, dom: "" })); }
        drawWallet(); render();
        if (b && !(c.brand && !isNew)) brandDialog([[saved, b]]);
      }
    });
  }
  // détail : code-barres, code de paiement caché, Montrer en caisse, Partager, Modifier
  async function cardDetail(id) {
    const c = S().cards.list.find(x => x.id === id); if (!c) return;
    const ph = c.photo ? await LU.cardPhoto(c.id) : null;
    // 2.7.10 : l'épingle directement sur la page de la carte
    const pinB = () => { const on = cardRegular(c); return `<button class="icon-del" data-x="pin" aria-label="${on ? "Désépingler (descendre dans Autres)" : "Épingler dans Utilisées régulièrement"}" title="${on ? "Désépingler" : "Épingler"}">${ic(on ? "pin" : "pinoff", BLUE, 24)}</button>`; };
    const d = overlay(`<div class="dh"><h2>${esc(c.store || "Carte")}</h2>${pinB()}<button class="icon-del" data-x="x" aria-label="Fermer">${ic("x", "#4a5370", 24)}</button></div>
      ${barcodeHtml(c, false)}${c.code ? `<div class="cnum">${esc(pretty(c.code, c.format))}</div>` : ""}
      ${ph ? `<img class="cph" src="${URL.createObjectURL(ph)}" alt="Photo de la carte">` : ""}
      ${c.pay ? `<div class="pay"><span>Code de paiement</span><b id="pv">••••</b><button class="icon-del" data-x="eye" aria-label="Voir le code">${ic("eye", BLUE, 22)}</button></div>` : ""}
      <div class="muted small">${ic("lock", "#5d6680", 16)} Sur votre téléphone et ce PC. Envoyée ailleurs seulement si vous la partagez.</div>
      <button class="btn-grad big" data-x="show">Montrer en caisse</button>
      <div style="display:flex;gap:8px"><button class="btn-line wide" data-x="edit">${ic("edit", BLUE, 20)} Modifier</button><button class="btn-line wide" data-x="share">${ic("sharei", BLUE, 20)} Partager la carte</button></div>`);
    let shown = false;
    d.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.x === "x") d.close();
      if (b.dataset.x === "pin") { c.pin = cardRegular(c) ? -Date.now() : Date.now(); LU.cardPut(Object.assign({}, c)); b.outerHTML = pinB(); drawWallet(); return; }
      if (b.dataset.x === "eye") { shown = !shown; d.querySelector("#pv").textContent = shown ? c.pay : "••••"; b.innerHTML = ic(shown ? "eyeoff" : "eye", BLUE, 22); }
      if (b.dataset.x === "show") cardShow(c.id);
      if (b.dataset.x === "edit") { d.close(); cardEdit(c, false); }
      if (b.dataset.x === "share") {
        const s = overlay(`<h2>Partager la carte ${esc(c.store)}</h2>${c.code ? `<div>Numéro : ${esc(pretty(c.code, c.format))}</div>` : ""}
          ${c.pay ? `<div><b>Code de paiement : ${esc(c.pay)}</b></div><label class="cb"><input type="checkbox" id="sp"> Partager aussi le code de paiement</label>` : ""}
          <div class="acts"><button class="btn-line" data-x="no">Annuler</button><button class="btn-grad" data-x="go">Partager</button></div>`);
        s.addEventListener("click", ev => { const bb = ev.target.closest("button"); if (!bb) return; if (bb.dataset.x === "go") shareTextOut(cardsShareText([c], !!(s.querySelector("#sp") && s.querySelector("#sp").checked))); s.close(); });
      }
    });
  }
  // en caisse : plein écran blanc, gros code-barres, code de paiement caché
  async function cardShow(id) {
    const c = S().cards.list.find(x => x.id === id); if (!c) return;
    LU.cardUse(c.id); // tri par usage : compté ici et sur le téléphone relié, jamais en ligne
    const ph = c.photo ? await LU.cardPhoto(c.id) : null;
    const d = overlay(`<div class="dh"><h2>${esc(c.store || "Carte")}</h2><button class="icon-del" data-x="x" aria-label="Fermer">${ic("x", "#4a5370", 24)}</button></div>
      ${barcodeHtml(c, true)}${c.code ? `<div class="cnum big">${esc(pretty(c.code, c.format))}</div>` : ""}
      ${ph ? `<img class="cph" src="${URL.createObjectURL(ph)}" alt="Photo de la carte">` : ""}
      ${c.pay ? `<div class="pay"><span>Code de paiement</span><b id="pv">••••</b><button class="icon-del" data-x="eye" aria-label="Voir le code">${ic("eye", BLUE, 22)}</button></div>` : ""}`, "show");
    let shown = false;
    d.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.x === "x") d.close(); if (b.dataset.x === "eye") { shown = !shown; d.querySelector("#pv").textContent = shown ? c.pay : "••••"; } });
  }

  // ------------------------------------------------------------ Paramètres, ex À propos (comme ui/About.kt)
  function aboutView() {
    // 2.8.0 (comme ui/About.kt) : version sous « ListUp » ; 2.9.11 : Sauvegarde (09b-sauvegarde.js) ; 2.9.23 : « Pro » sous la version et pas de ligne Pro en version Pro, plus de partage ni de QR code
    const flag = l => l === "fr" ? `<svg viewBox="0 0 3 2" width="36" height="24"><rect width="1" height="2" fill="#0055A4"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#EF4135"/></svg>`
      : `<svg viewBox="0 0 19 10" width="36" height="24">${[...Array(13)].map((_, i) => `<rect y="${i * 10 / 13}" width="19" height="${10 / 13 + 0.02}" fill="${i % 2 ? "#fff" : "#B22234"}"/>`).join("")}<rect width="7.6" height="${70 / 13}" fill="#3C3B6E"/>${[...Array(20)].map((_, k) => `<circle cx="${7.6 * ((k % 5) + .5) / 5}" cy="${(70 / 13) * (Math.floor(k / 5) + .5) / 4}" r=".28" fill="#fff"/>`).join("")}</svg>`;
    // 2.9.9 : une ligne de tuiles ; types de listes, cartes, exemples et langue sont dans la fenêtre Options
    const tile = (x, icon, name, keep) => `<button class="on" data-x="${x}">${ic(icon, "#2A4BC8", 24)}<span${keep ? ' translate="no"' : ""}>${name}</span></button>`;
    const draw = () => `<button class="aclose" data-x="x" aria-label="Fermer">${ic("x", "#9aa3b5", 24)}</button>
      <div class="ahero${LU.isPro() ? " pro" : ""}" translate="no"><img src="logo-fond.jpg" alt=""><b>ListUp</b><span>${esc(LU.VERSION)}</span>${LU.isPro() ? "<i>Pro</i>" : ""}</div>
      <div class="abody">
        <div class="akinds"><div>${tile("options", "widgets", "Options")}${tile("name", "person", esc((LU.S.ident && LU.S.ident.name) || "?"), true)}</div></div>
        ${LU.isPro() ? "" : proAboutRow()}
        ${backupRow()}
        <button class="abwf" data-x="bwf" translate="no"><img src="bwf.png" alt="">Blue White Flag</button>
      </div>`;
    // fenêtre Options (comme OptionsDialog de About.kt) : au moins un type reste coché ; rien n'est supprimé
    const options = () => {
      const row = (on, x, v, icon, name) => `<button class="oprow" role="checkbox" aria-checked="${on}" data-o="${x}" data-v="${v}">${ic(icon, on ? BLUE : "#5D6680", 24)}<span>${name}</span>${ic(on ? "boxon" : "boxoff", on ? BLUE : "#5D6680", 26)}</button>`;
      const lng = (l, name) => `<button class="${lang() === l ? "on" : ""}" aria-pressed="${lang() === l}" data-o="lang" data-v="${l}" translate="no">${flag(l)}${name}</button>`;
      const view = () => `<div class="ophead"><h2>Options</h2><button data-o="x" aria-label="Fermer" title="Fermer">${ic("x", "#1B1F2A", 24)}</button></div>
        ${KINDS.map(([k, i, n]) => row(kindOn(k), "kind", k, i, tr(n))).join("")}
        ${row(cardsOn(), "cards", "", "card", "Cartes de fidélité")}${row(lay().showEx !== false, "ex", "", "book", "Exemples")}
        <div class="oplang">${lng("fr", "Français")}${lng("en", "English")}</div>`;
      const w = overlay(view(), "options");
      w.addEventListener("click", e => {
        const b = e.target.closest("[data-o]"); if (!b) return;
        const o = b.dataset.o, v = b.dataset.v;
        if (o === "x") { w.close(); return; }
        // « todo » reste écrit à côté d'« action », pour un téléphone d'avant la 2.9.35
        const flip = (k, on) => editLay(l => { const ks = k === "action" ? ["todo", "action"] : [k]; l.off = (l.off || []).filter(x => !ks.includes(x)).concat(on ? ks : []); });
        if (o === "kind") { const on = kindOn(v); if (on && KINDS.filter(x => kindOn(x[0])).length === 1) return; flip(v, on); }
        if (o === "cards") flip("cards", cardsOn());
        if (o === "ex") editLay(l => { l.showEx = l.showEx === false; });
        if (o === "lang") { const was = lang(); if (was === v) return; ui.lang = v; saveUi(); if (was === "en") { location.reload(); return; } applyLang(); }
        w.innerHTML = view(); d.innerHTML = draw(); render();
        const f = w.querySelector(`[data-o="${o}"][data-v="${v}"]`); if (f) f.focus(); // clavier : on reste sur la même ligne
      });
    };
    const d = overlay(draw(), "about");
    d.addEventListener("click", e => {
      const b = e.target.closest("[data-x]"); if (!b) return;
      if (b.dataset.x === "x") d.close();
      if (b.dataset.x === "pro") proView();
      // 2.9.37 : plus de tuile Mes cartes, son bouton est en haut de la colonne (pas de tuile PC : elle sert à relier un PC depuis le téléphone)
      // 2.9.3 : la ligne Blue White Flag ouvre la page de l'éditeur (logo en grand, nom, contact), comme sur le téléphone
      if (b.dataset.x === "bwf") {
        const w = overlay(`<button class="aclose bwfx" data-y="x" aria-label="${tr("Fermer")}">${ic("x", "#9aa3b5", 24)}</button>
          <div class="bwfmid" translate="no"><img src="bwf-grand.png" alt="Blue White Flag"><div>Blue White Flag</div></div>
          <div class="bwfct"><span>${tr("Contact")}</span><a href="mailto:bluewhiteflag48@gmail.com">bluewhiteflag48@gmail.com</a></div>`, "bwfpage");
        w.addEventListener("click", ev => { if (ev.target.closest('[data-y="x"]')) w.close(); });
        return;
      }
      if (b.dataset.x === "options") options();
      if (b.dataset.x === "backup") backupView(() => { d.innerHTML = draw(); });
      // 2.8.8 : tuile du prénom ; le changement part au téléphone, qui le diffuse dans les listes
      if (b.dataset.x === "name") {
        const n = dialog(`<div class="dh"><h2>Votre nom</h2><button class="icon-del okg" data-x="ok" aria-label="Valider" title="Valider">${ic("check", OKGREEN, 32)}</button></div>
          <label class="fld"><span class="flab">Votre prénom</span><input type="text" id="nm" value="${esc((LU.S.ident && LU.S.ident.name) || "")}" maxlength="40"></label>
          <div class="muted small">C’est le nom que voient les autres participants de vos listes partagées. Il change aussi chez eux.</div>`);
        modal.querySelector(".veil").style.zIndex = 30; // au-dessus de la page Paramètres
        capInput(n.querySelector("#nm"));
        const ok = () => { const v = n.querySelector("#nm").value.trim(); if (!v) return; LU.renameMe(v); close(); d.innerHTML = draw(); render(); };
        n.addEventListener("click", ev => { if (ev.target.closest('[data-x="ok"]')) ok(); });
        n.querySelector("#nm").addEventListener("keydown", ev => { if (ev.key === "Enter") ok(); });
      }
    });
  }

  /** Page de l'écran principal : lists, cards ou msg. */
  function goPage(k) { ui.page = k; ui.trash = null; ui.msgList = null; if (k === "cards") wallet = { pick: null, pay: false }; saveUi(); window.scrollTo(0, 0); render(); }

  // cartes reçues par la page « carte » (même site) ou collées
  function checkImport() {
    let f = null; try { f = localStorage.getItem("listup-pc-import"); localStorage.removeItem("listup-pc-import"); } catch {}
    const cs = f && parseCardLink("carte#" + f); if (cs) { if (cardsOn()) receiveCards(cs); else toast("Cartes de fidélité désactivées dans Paramètres."); }
  }
  document.addEventListener("paste", e => {
    if (e.target.closest && e.target.closest("input,textarea")) return;
    const t = e.clipboardData && e.clipboardData.getData("text"); const cs = parseCardLink(t);
    if (cs && cardsOn() && !cardsAllKnown(cs)) receiveCards(cs);
  });

  async function openDoc(st, t) {
    toast("Ouverture…");
    const b = await LU.ticketFile(st.id, t);
    if (!b) { toast("Fichier pas encore disponible : le téléphone qui l’a ajouté doit être en ligne."); return; }
    const u = URL.createObjectURL(b);
    if (isImg(t) || (t.mime || "") === "application/pdf") window.open(u, "_blank", "noopener");
    else { const a = document.createElement("a"); a.href = u; a.download = t.file || "document"; a.click(); }
    toastEl.hidden = true;
  }

  // menus
  let menuEl = null;
  function closeMenu() { if (menuEl) { menuEl.remove(); menuEl = null; } }
  function menu(anchor, entries) {
    closeMenu();
    const r = anchor.getBoundingClientRect();
    menuEl = document.createElement("div"); menuEl.className = "menu";
    menuEl.innerHTML = entries.map((e, i) => `<button data-i="${i}" class="${e.red ? "red" : ""}" ${e.off ? "disabled" : ""}>${e.dot ? `<i class="mdot" style="background:${RAINBOW}"></i>` : ""}${esc(e.label)}</button>`).join("");
    document.body.appendChild(menuEl);
    menuEl.style.left = Math.min(r.left, innerWidth - menuEl.offsetWidth - 8) + "px";
    menuEl.style.top = Math.min(r.bottom + 4, innerHeight - menuEl.offsetHeight - 8) + "px";
    menuEl.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const f = entries[+b.dataset.i].run; closeMenu(); f && f(); });
  }
  document.addEventListener("mousedown", e => { if (menuEl && !menuEl.contains(e.target)) closeMenu(); });

  // ------------------------------------------------------------ actions
  // catégorie : menu ⋯ à droite du titre (2.7.4, remplace le clic droit) = sa couleur, prise par tous ses produits
  const catColor = c => colorDialog(`Couleur · ${c}`, LU.colOf(LU.colKey.cat(c)), k => { LU.setCol(LU.colKey.cat(c), k); render(); });
  // étiquette Notes : sa couleur ne colore que l'étiquette (2.7.4)
  const sectionColor = k => { const K = KINDS.find(x => x[0] === k); colorDialog(`Couleur · ${K ? K[2] : k === "trash" ? "Corbeille" : k}`, LU.colOf(LU.colKey.section(k)), c => {
    if (k !== "note") Object.values(S().lists).forEach(L => { const ls = LU.state(L); if (ls.kindKey === k) LU.setCol(LU.colKey.list(ls.id), null); });
    LU.setCol(LU.colKey.section(k), c); render();
  }); };
  const emptyTrashAsk = () => askConfirm("Vider la corbeille ?", "Tout ce qu’elle contient sera effacé définitivement.", "Vider", () => { emptyTrash(); ui.trash = null; render(); });
  // 2.7.7 : étiquette d'une section de Listes : menu ⋯ (Couleur, Supprimer ses listes) à la place du clic droit
  app.addEventListener("click", async e => {
    const el = e.target.closest("[data-act]"); if (!el) return;
    const act = el.dataset.act, id = el.dataset.id, v = el.dataset.v;
    const st = curList();
    // 2.7.11 : ouvrir une liste ou les notes depuis la colonne ramène sur la page Listes
    if (["open", "newlist", "newnote"].includes(act) && !e.target.closest(".more")) ui.page = "lists";
    switch (act) {
      case "page": goPage(v); break;
      case "msgopen": ui.msgList = id; saveUi(); window.scrollTo(0, 0); render(); break;
      case "msgall": ui.msgList = null; saveUi(); render(); break;
      case "notegrp": if (e.target.closest(".more")) return; openNotes(v); break;
      case "fold-ngrp": { const o = ui.nopen || noteGroups(lists().filter(l => l.isNote)), on = o.includes(v); ui.nopen = on ? o.filter(g => g !== v) : o.concat(v); ui.ngroup = on ? (ui.ngroup === v ? null : ui.ngroup) : v; render(); break; }
      case "opennote": {
        if (e.target.closest(".more")) return;
        const L = S().lists[id];
        if (L && isLocked(id)) askCode("Note verrouillée", `Code de « ${displayName(LU.state(L))} »`, "Ouvrir", c => lockOk(id, c), () => noteDialog(id));
        else noteDialog(id);
        break;
      }
      case "newnote": if (!proBlocked("list", "note")) noteDialog(null); break;
      case "noteview": ui.noteCards = v === "cards"; render(); break;
      case "occ": moveOcc(Number(v)); break;
      case "nqclear": ui.nq = ""; render(); break;
      case "notemenu": {
        e.stopPropagation();
        const L = S().lists[id]; if (!L) return; const ls = LU.state(L);
        const g = noteGroupOf(id);
        menu(el, [
          // 2.9.30 : toujours dans un groupe, « Principales » en premier
          ...[MAIN, ...lay().groups.filter(x => x !== MAIN)].filter(x => x !== g).map(x => ({ label: `Ranger dans « ${groupLabel(x)} »`, run: () => { setNoteGroup(id, x); render(); } })),
          { label: "Nouveau groupe…", run: () => askText("Nouveau groupe", "", "Créer", n => { setNoteGroup(id, n); render(); }) },
          // couleur de la note : dans ce menu, pas dans la note ouverte (2.7.2)
          { label: "Couleur", dot: true, run: () => colorDialog(`Couleur de « ${displayName(ls)} »`, LU.colOf(LU.colKey.list(id)), c => { LU.setCol(LU.colKey.list(id), c); render(); }) },
          // verrouiller par un code à 4 chiffres / déverrouiller (2.7.4)
          isLocked(id) ? { label: "Déverrouiller", run: () => askCode(`Déverrouiller « ${displayName(ls)} »`, "Code actuel", "Déverrouiller", c => lockOk(id, c), () => { LU.setCol("lock:" + id, null); render(); }) }
            : { label: "Verrouiller", run: () => lockDialog(id, displayName(ls) || "Sans titre") },
          { label: "Partager", run: () => {
            const go = () => { ui.cur = id; ui.tab = "share"; ui.notes = false; saveUi(); render(); };
            // note verrouillée : alerte avant de la partager
            if (isLocked(id)) askCode("Note verrouillée", "Elle sera envoyée lisible, sans code, aux personnes avec qui vous la partagez. Code de la note pour la partager quand même :", "Partager quand même", c => lockOk(id, c), go, true, false);
            else go();
          } },
          { label: "Supprimer", red: true, run: () => {
            const shared = ls.members.filter(m => m.active).length > 1;
            askConfirm(`Mettre la note « ${displayName(ls)} » à la corbeille ?`, "Elle reste restaurable depuis la Corbeille, tout en bas de la colonne.", "Supprimer", () => { trashList(id); render(); });
          } },
        ]);
        break;
      }
      case "open": if (e.target.closest(".more")) return; ui.cur = id; ui.trash = null; ui.notes = false; ui.noteCards = false; if (ui.tab === "share" || ui.tab === "docs") ui.tab = "shop"; saveUi(); render(); break;
      case "listmenu": {
        e.stopPropagation();
        const L = S().lists[id]; if (!L) return; const ls = LU.state(L);
        const g = groupOf(id);
        const bin = { label: "Supprimer", red: true, run: () => askConfirm(`Mettre « ${displayName(ls)} » à la corbeille ?`, "Elle reste restaurable depuis la Corbeille, tout en bas de la colonne.", "Supprimer", () => { trashList(id); render(); }) };
        if (isArch(id)) { menu(el, [{ label: "Sortir des archives", run: () => { archiveList(id, false); render(); } }, bin]); break; }
        menu(el, [
          { label: "Renommer", run: () => askText("Renommer la liste", displayName(ls), "OK", n => LU.rename(id, n)) },
          { label: "Couleur", dot: true, run: () => colorDialog(`Couleur de « ${displayName(ls)} »`, LU.colOf(LU.colKey.list(id)), c => { LU.setCol(LU.colKey.list(id), c); render(); }) },
          ...(ls.isTodo ? [] : [{ label: "Magasin…", run: () => storeDialog(ls) }]),
          // 2.7.3 : partager la liste d'ici (invitation, avec ses couleurs du moment)
          { label: "Partager", run: () => shareList(id) },
          ...listGroups().filter(x => x !== g).map(x => ({ label: `Ranger dans « ${x} »`, run: () => { setGroup(id, x); render(); } })),
          { label: "Nouveau groupe…", run: () => askText("Nouveau groupe", "", "Créer", n => { setGroup(id, n); render(); }) },
          ...(g ? [{ label: `Sortir de « ${g} »`, run: () => { setGroup(id, null); flashIds([id]); render(); } }] : []),
          ...(ls.kindKey === "shop" ? [{ label: "Archiver", run: () => { archiveList(id, true); render(); } }] : []),
          bin,
        ]);
        break;
      }
      case "newlist": if (!proBlocked("list", firstKind())) newListDialog(); break;
      // 2.9.29 : la catégorie passe en haut et s'ouvre, les autres se replient ; le titre, lui, l'ouvre ou la replie sur place
      case "order": { LU.setLay(Object.assign({}, lay(), { first: v })); ui.kinds = [v]; ui.trashOpen = false; render(); const a = document.querySelector("aside"); if (a) a.scrollTop = 0; break; }
      case "fold-kind": ui.kinds = openKinds().includes(v) ? openKinds().filter(k => k !== v) : openKinds().concat(v); render(); break;
      case "about": aboutView(); break;
      case "thrown": ui.trash = v; ui.page = "lists"; ui.notes = false; render(); break;
      case "closetrash": ui.trash = null; render(); break;
      case "untrash": untrashList(id); render(); break;
      case "purgelist": { const l = allLists().find(x => x.id === id); if (l) askConfirm(`Effacer « ${displayName(l)} » définitivement ?`, isShared(l) ? "Vous vous désinscrivez ; les autres participants la gardent." : "", "Effacer", () => { purgeList(id); render(); }); break; }
      case "fold-trash": ui.trashOpen = !ui.trashOpen; render(); break;
      case "trashmenu": {
        e.stopPropagation();
        menu(el, [{ label: "Couleur", dot: true, run: () => sectionColor("trash") }].concat(trashCount() ? [{ label: "Vider la corbeille", red: true, run: emptyTrashAsk }] : []));
        break;
      }
      case "restoreitem": { const g = thrown(ui.trash).find(([l, g]) => l.id === v && g.item.id === id); if (g) restoreItem(v, g[1]); render(); break; }
      case "purgeitem": { const g = thrown(ui.trash).find(([l, g]) => l.id === v && g.item.id === id); if (g) askConfirm(`Effacer « ${g[1].item.name} » définitivement ?`, "", "Effacer", () => { purgeItems([v + ":" + id]); render(); }); break; }
      case "purgeall": { const xs = thrown(v); askConfirm(`Effacer les ${xs.length} éléments définitivement ?`, "", "Effacer", () => { purgeItems(xs.map(([l, g]) => l.id + ":" + g.item.id)); render(); }); break; }
      case "cards": walletView(); break;
      case "showcard": { const cs = cardsFor(st && st.store); if (cs.length === 1) cardShow(cs[0].id); else menu(el, cs.map(c => ({ label: c.store + (c.code ? " · …" + c.code.slice(-4) : ""), run: () => cardShow(c.id) }))); break; }
      case "groups": groupsDialog(); break;
      case "fold-grp": { const l = JSON.parse(JSON.stringify(lay())); l.closed = l.closed.includes(v) ? l.closed.filter(x => x !== v) : l.closed.concat(v); LU.setLay(l); render(); break; }
      case "grpmenu": {
        e.stopPropagation();
        // « Principales » : sa couleur seulement
        const fixed = el.dataset.k === "note" && v === MAIN;
        menu(el, [
          { label: "Renommer", run: () => askText("Renommer le groupe", v, "OK", t => {
            if (!t || t === v || lay().groups.includes(t) || isMain(t)) return;
            const l = JSON.parse(JSON.stringify(lay()));
            l.groups = l.groups.map(g => g === v ? t : g); for (const k of Object.keys(l.groupOf)) if (l.groupOf[k] === v) l.groupOf[k] = t;
            l.closed = l.closed.map(g => g === v ? t : g); LU.setLay(l); LU.renameCol(LU.colKey.group(v), LU.colKey.group(t));
            if (ui.ntop === v) ui.ntop = t; if (ui.ngroup === v) ui.ngroup = t; if (ui.nopen) ui.nopen = ui.nopen.map(g => g === v ? t : g); render();
          }) },
          { label: "Couleur", dot: true, run: () => colorDialog(`Couleur du groupe « ${fixed ? groupLabel(v) : v} »`, LU.colOf(LU.colKey.group(v)), c => { LU.setCol(LU.colKey.group(v), c); render(); }) },
          { label: "Supprimer le groupe", red: true, run: () => deleteGroup(v) },
        ].filter(x => !fixed || x.dot));
        break;
      }
      case "tab": ui.tab = v; saveUi(); render(); break;
      case "chat": chatDialog(st.id, null); break;
      case "chatitem": chatDialog(st.id, id); break;
      case "status": { if (v === "todo") { const x = st.items.find(i => i.id === id); if (x) restoreCategory(x); } LU.setStatus(st.id, id, v); if (v !== "todo") pruneCategories(); break; }
      case "warn": {
        const x = st.items.find(i => i.id === id); if (!x) break;
        const c = LU.conflicts.find(c => c.itemId === id), d = dupsOf(x, st);
        const msg = c ? c.text : `En double : ${[...new Set([x, ...d].map(i => i.addedBy || "?"))].join(" et ")} l’ont ajouté.`;
        menu(el, [{ label: msg, off: true }, { label: "Garder", run: () => { LU.keepAlert([id, ...d.map(i => i.id)]); render(); } },
          { label: "Retirer", red: true, run: () => { LU.deleteItem(st.id, id); LU.dismissConflict(id); if (d.length === 1) LU.keepAlert(d.map(i => i.id)); } }]);
        break;
      }
      case "postpone": postponeDialog(st, st.items.find(x => x.id === id)); break;
      case "edit": itemDialog(st, st.items.find(x => x.id === id)); break;
      case "add": if (!proBlocked("item", st.id)) itemDialog(st, null); break;
      case "scanadd": if (!proBlocked("item", st.id)) itemDialog(st, null, true); break;
      case "fold": { if (dragging) return; const c = new Set(S().closed); c.has(v) ? c.delete(v) : c.add(v); S().closed = [...c]; LU.save(); render(); break; }
      case "catmenu": e.stopPropagation(); menu(el, [{ label: "Couleur", dot: true, run: () => catColor(v) }, { label: v === OTHER ? "Supprimer les produits" : "Supprimer la catégorie", red: true, run: () => deleteCategoryAsk(st, v) }]); break;
      case "headmenu": {
        e.stopPropagation();
        const ids = JSON.parse(el.dataset.ids), xs = st.items.filter(x => ids.includes(x.id)), n = xs.length;
        menu(el, [{ label: n > 1 ? `Supprimer les ${n} tâches en dessous` : "Supprimer la tâche en dessous", red: true, run: () =>
          askChoice(n > 1 ? `Supprimer les ${n} tâches « ${v} » ?` : `Supprimer la tâche « ${v} » ?`, null, ["", names(xs) + (n > 1 ? " : supprimées" : " : supprimée") + " pour tous les participants."],
            n > 1 ? `Supprimer les ${n} tâches` : "Supprimer la tâche", () => xs.forEach(x => LU.deleteItem(st.id, x.id))) }]);
        break;
      }
      case "secmenu": {
        e.stopPropagation();
        const xs = lists().filter(l => l.kindKey === v && !isArch(l.id)), n = xs.length, K = KINDS.find(x => x[0] === v), w = v === "note" ? "note" : "liste";
        // 2.9.30 : chercher dans toutes les notes, tous groupes confondus
        const find = v === "note" && n ? [{ label: "Chercher…", run: () => { openNotes(null); const q = document.getElementById("nq"); if (q) q.focus(); } }] : [];
        menu(el, find.concat([{ label: "Couleur", dot: true, run: () => sectionColor(v) }], v === "shop" ? [{ label: `Archives (${archives().length})`, run: () => goPage("arch") }] : [], n ? [{ label: `Supprimer ${n > 1 ? `les ${n} ${w}s` : `la ${w}`}${v === "note" ? "" : " " + K[2]}`, red: true, run: () => deleteSection(v) }] : []));
        break;
      }
      case "foldall": { const keys = JSON.parse(el.dataset.keys); const c = new Set(S().closed); keys.forEach(k => v === "1" ? c.add(k) : c.delete(k)); S().closed = [...c]; LU.save(); render(); break; }
      case "sort": { const status = ui.tab === "shop" ? "todo" : ui.tab; const so = sortOf(curList(), status); ui.sort[status] = so.k === v ? { k: v, asc: !so.asc } : { k: v, asc: true }; saveUi(); render(); break; }
      case "remove": {
        const self = id === S().ident.dev;
        askConfirm(self ? `Vous désinscrire de « ${displayName(st)} » ?` : `Retirer ${v} de la liste ?`, "", self ? "Se désinscrire" : "Retirer", () => LU.removeMember(st.id, id, v));
        break;
      }
      case "invite": {
        if (proBlocked("invite", st.id)) break;
        const t = LU.inviteText(st.id, categoryOf);
        try { await navigator.clipboard.writeText(t); toast("Lien copié : collez-le dans un mail ou un message."); } catch { showCopy("Copiez l’invitation", t); }
        break;
      }
      case "sharelist": shareList(st.id); break;
      case "pick": document.getElementById("file").click(); break;
      case "receipt": case "rematch": {
        if (ui.reading) break;
        // 2.7.5 : toujours le choix parmi les photos et les PDF de la liste ; 2.7.8 : tickets déjà rapprochés pour « Rééditer »
        const again = act === "rematch";
        const ims = st.tickets.filter(t => (isImg(t) || isPdf(t)) && (!again || st.matches[t.id])).reverse();
        if (again && ims.length === 1) { readReceipt(st, ims[0]); break; }
        const d = overlay(`<div class="dh"><h2>${again ? "Quel ticket ?" : "Quel ticket lire ?"}</h2><button class="icon-del" data-x="no" aria-label="Fermer">${ic("x", "#4a5370", 24)}</button></div>
          <div class="rcpick">${ims.map(t => `<button data-t="${t.id}"><span class="th">${thumbs.get(t.id) ? `<img src="${thumbs.get(t.id)}" alt="">` : esc(ext(t))}</span><small>${new Date(t.at).toLocaleString(LOC(), { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</small></button>`).join("")}</div>`);
        d.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; d.close(); const t = ims.find(x => x.id === b.dataset.t); if (t) readReceipt(st, t); });
        break;
      }
      case "deldoc": {
        const t = st.tickets.find(x => x.id === id); if (!t) break;
        askConfirm(isImg(t) ? "Supprimer cette photo ?" : "Supprimer ce document ?", isShared(st) ? "Elle disparaît aussi chez les autres participants." : "", "Supprimer", () => { LU.deleteTicket(st.id, t.id); thumbs.delete(t.id); });
        break;
      }
      case "journal": ui.journal = !ui.journal; render(); break;
      case "broadcast": {
        const others = st.members.filter(m => m.active && m.dev !== S().ident.dev).map(m => m.name).join(", ");
        askConfirm(`Diffuser votre organisation à ${others} ?`, "Catégories et leur ordre, catégorie de chaque produit, ordre des produits, et couleurs. Chacun choisira de prendre l’organisation et/ou les couleurs.", "Diffuser", () => {
          const prod = {}; st.items.forEach(x => prod[normalize(x.name)] = categoryOf(x));
          const order = mine(st.id, st.items).slice().sort((a, b) => catIndex(categoryOf(a)) - catIndex(categoryOf(b))).map(x => x.id);
          // couleurs du moment (2.7.3) : chacun choisit à l'arrivée de les prendre ou non
          const cc = st.isTodo ? [] : [...new Set(st.items.map(x => categoryOf(x)))];
          const colk = [LU.colKey.list(st.id), ...st.items.map(x => LU.colKey.item(st.id, x.id)), ...cc.map(c => LU.colKey.cat(c))];
          const col = {}; colk.forEach(k => { const c = LU.colOf(k); if (c) col[k] = c; });
          LU.broadcastLayout(st.id, cats(), prod, order, col, colk); toast("Organisation envoyée");
        }, false);
        break;
      }
      case "opendoc": { const t = st.tickets.find(x => x.id === id); if (t) openDoc(st, t); break; }
      case "unlink": askConfirm("Délier ce PC ?", "Ses listes et réglages y seront effacés (pas sur le téléphone).", "Délier", () => { toast("Déliaison…"); LU.unlink(); }); break;
    }
  });
  // ------------------------------------------------------------ Sauvegarde (2.9.11, comme ui/BackupScreen.kt ; fichier .lup : backup.js)
  const LUP = [{ description: "Sauvegarde ListUp", accept: { "application/octet-stream": [".lup"] } }];
  function sizeLabel(b) { const m = b / 1048576; return m >= 10 ? Math.floor(m) + " Mo" : m >= 1 ? m.toFixed(1).replace(".", ",") + " Mo" : Math.max(1, Math.floor(b / 1024)) + " ko"; }
  const longDay = t => new Date(t).toLocaleDateString(LOC(), { weekday: "long", day: "numeric", month: "long" });
  function backupWhen(t) {
    const day = x => { const d = new Date(x); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000; };
    const n = day(Date.now()) - day(t), w = n === 0 ? tr("aujourd’hui") : n === 1 ? tr("hier") : longDay(t);
    return (lang() === "en" ? w[0].toUpperCase() + w.slice(1) : w) + " " + new Date(t).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }
  /** Ligne « Sauvegarde » des Paramètres : date du dernier export depuis ce PC. */
  function backupRow() {
    const b = LU.S.bk;
    return `<button class="arow bkrow" data-x="backup">${ic("upload", "#9fc2ff", 24)}<span class="grow">Sauvegarde${b ? `<small>${esc(backupWhen(b.at))}</small>` : ""}</span>${ic("chevr", "#9fc2ff", 24)}</button>`;
  }
  const bkHead = (title, x = "x") => `<div class="dh"><h2>${title}</h2><button class="icon-del" data-x="${x}" aria-label="Fermer" title="Fermer">${ic("x", "#4a5370", 24)}</button></div>`;
  const pwField = (id, label, eye) => `<label class="bkl">${label}<span class="codew"><input type="password" id="${id}" autocomplete="new-password">${eye ? `<button type="button" class="eye" data-eye="${eye}" aria-label="Afficher" title="Afficher">${ic("eye", BLUE, 22)}</button>` : ""}</span></label>`;
  function say(text) {
    const d = overlay(`<div>${text}</div><button class="btn-grad big" data-x="x">OK</button>`, "bksay");
    d.addEventListener("click", e => { if (e.target.closest("[data-x]")) d.close(); }); d.querySelector("button").focus();
  }
  /** Fenêtre d'attente ; ne se ferme que par la fonction rendue. */
  function working(title) {
    const d = overlay(`<h2>${title}</h2><progress max="1" value="0"></progress>`, "bksay"), end = d.close; d.close = () => {};
    return { set: p => { d.querySelector("progress").value = p; }, end };
  }

  /** Choisir le mot de passe, ou le modifier (l'actuel est demandé). */
  function backupPassword(change, onDone) {
    const d = overlay(`<div class="dh"><h2>${change ? "Modifier le mot de passe" : "Choisir un mot de passe"}</h2></div>
      ${change ? pwField("bkc", "Mot de passe actuel", "bkc,bk1,bk2") : ""}${pwField("bk1", change ? "Nouveau" : "Mot de passe", change ? "" : "bk1,bk2")}${pwField("bk2", "Confirmer")}
      <div class="codeerr" hidden></div>
      <div class="bkwarn">${ic("warn", "#d93025", 20)}<span>Sans lui, la sauvegarde ne peut pas être ouverte. Notez-le.</span></div>
      <div class="acts"><button data-x="no">Annuler</button><button data-x="ok" disabled>Valider</button></div>`);
    const v = id => { const e = d.querySelector("#" + id); return e ? e.value : ""; }, ok = d.querySelector('[data-x="ok"]'), er = d.querySelector(".codeerr");
    const fail = t => { er.textContent = t ? tr(t) : ""; er.hidden = !t; };
    const upd = () => { ok.disabled = !(v("bk1") && v("bk1") === v("bk2") && (!change || v("bkc"))); fail(v("bk2") && v("bk1") !== v("bk2") ? "Les deux saisies sont différentes" : ""); };
    const go = async () => {
      if (ok.disabled) return; ok.disabled = true;
      try {
        if (change && await LU.backup.password() !== v("bkc")) { fail("Mot de passe incorrect"); return; }
        await LU.backup.setPassword(v("bk1")); d.close(); onDone();
      } catch (e) { fail(e.code ? e.message : "Sauvegarde impossible."); }
    };
    d.addEventListener("input", upd);
    d.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.tagName === "INPUT") go(); });
    d.addEventListener("click", e => { const b = e.target.closest("[data-x]"); if (!b) return; if (b.dataset.x === "ok") go(); else d.close(); });
    d.querySelector("input").focus();
  }

  function backupView(onClose) {
    let hasPw = false;
    const tile = (x, icon, name, main) => `<button class="bktile${main ? " main" : ""}" data-x="${x}">${ic(icon, main ? "#fff" : BLUE, 40)}<b>${name}</b><span>un fichier .lup</span></button>`;
    const view = () => {
      const b = LU.S.bk;
      return `${bkHead("Sauvegarde")}
        <div class="bklast"><span>Dernière sauvegarde</span><b>${b ? esc(backupWhen(b.at)) : "Aucune"}</b>${b ? `<small>${ic("okc", "#1f9d55", 14)}<span>${sizeLabel(b.size)}</span></small>` : ""}</div>
        <div class="bktiles">${tile("export", "upload", "Exporter", true)}${tile("import", "download", "Importer", false)}</div>
        <div class="bkpw"><i>${ic("key", BLUE, 24)}</i><span><b>Mot de passe</b><small>${hasPw ? "••••••••" : "Aucun"}</small></span><button class="icon-del" data-x="pw" aria-label="Modifier le mot de passe" title="Modifier le mot de passe">${ic("edit", BLUE, 24)}</button></div>`;
    };
    const d = overlay(view(), "backup");
    const draw = () => { d.innerHTML = view(); topActs(d); };
    const know = LU.backup.password().then(p => { hasPw = p !== null; draw(); });
    d.onclose = onClose;
    d.addEventListener("click", async e => {
      const b = e.target.closest("[data-x]"); if (!b) return;
      const x = b.dataset.x;
      if (x === "x") return d.close();
      await know;
      if (x === "pw") backupPassword(hasPw, () => { hasPw = true; draw(); });
      if (x === "export") { if (hasPw) backupExport(draw); else backupPassword(false, () => { hasPw = true; draw(); backupExport(draw); }); }
      if (x === "import") backupImport();
    });
  }

  async function backupExport(onDone) {
    const at = Date.now(), name = LU.backup.fileName(at); let fh = null;
    // la fenêtre « Enregistrer » d'abord : le navigateur ne l'accepte que juste après l'appui
    if (window.showSaveFilePicker) {
      try { fh = await showSaveFilePicker({ suggestedName: name, startIn: "downloads", types: LUP }); }
      catch (e) { if (e.name === "AbortError") return; } // sinon (bloquée par l'entreprise…) : téléchargement ordinaire
    }
    const w = working("Sauvegarde en cours");
    try {
      const { blob, missing } = await LU.backup.make(at, w.set);
      if (fh) { const s = await fh.createWritable(); await s.write(blob); await s.close(); }
      else { const a = document.createElement("a"), u = URL.createObjectURL(blob); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
      LU.backup.exported(at, blob.size); w.end(); onDone();
      const d = overlay(`${ic("okc", "#1f9d55", 56)}<h2>Sauvegarde exportée</h2><div translate="no">${esc(fh ? fh.name : name)}</div>
        <div class="bkwhere">${fh ? "" : ic("folder", "#5d6680", 20)}<span>${fh ? "" : "Téléchargements · "}${sizeLabel(blob.size)}</span></div>
        ${missing ? `<div class="bkwarn">${ic("warn", "#d93025", 20)}<span>${missing > 1 ? missing + " photos ou documents non inclus" : "1 photo ou document non inclus"} : le téléphone doit être en ligne.</span></div>` : ""}
        <button class="btn-grad big" data-x="x">OK</button>`, "bksay");
      d.addEventListener("click", e => { if (e.target.closest("[data-x]")) d.close(); }); d.querySelector("button").focus();
    } catch (e) {
      console.warn("sauvegarde", e); w.end(); if (fh && fh.remove) fh.remove().catch(() => {});
      say("Sauvegarde impossible.");
    }
  }

  async function backupImport() {
    let f = null;
    if (window.showOpenFilePicker) {
      try { f = await (await showOpenFilePicker({ startIn: "downloads", types: LUP, excludeAcceptAllOption: true }))[0].getFile(); }
      catch (e) { if (e.name === "AbortError") return; }
    }
    if (!f) f = await new Promise(ok => {
      const i = document.createElement("input"); i.type = "file"; i.accept = ".lup";
      i.onchange = () => ok(i.files[0]); i.oncancel = () => ok(null); i.click();
    });
    if (!f) return;
    if (!await LU.backup.isBackup(f).catch(() => false)) { say(LU.backup.NOT_LUP); return; }
    const d = overlay(`<div class="dh"><h2>Mot de passe du fichier</h2></div><div class="muted" translate="no">${esc(f.name)}</div>${pwField("bko", "Mot de passe", "bko")}<div class="codeerr" hidden></div>
      <div class="acts"><button data-x="no">Annuler</button><button data-x="ok" disabled>Ouvrir</button></div>`);
    const i = d.querySelector("#bko"), ok = d.querySelector('[data-x="ok"]'), er = d.querySelector(".codeerr");
    const go = async () => {
      if (ok.disabled) return; ok.disabled = true; er.hidden = true;
      try { const p = await LU.backup.open(f, i.value); d.close(); backupPreview(p); }
      catch (e) { er.textContent = tr(e.code ? e.message : "Ce fichier ne peut pas être ouvert"); er.hidden = false; ok.disabled = false; }
    };
    i.addEventListener("input", () => { ok.disabled = !i.value; er.hidden = true; });
    i.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
    d.addEventListener("click", e => { const b = e.target.closest("[data-x]"); if (!b) return; if (b.dataset.x === "ok") go(); else d.close(); });
    i.focus();
  }

  /** Ce que la sauvegarde ajouterait, puis « Ajouter au PC ». */
  function backupPreview(p) {
    const n = (v, l) => `<div><b>+${v}</b><span>${l}</span></div>`;
    const d = overlay(`${bkHead("Importer")}
      ${p.at ? `<div class="muted">Sauvegarde du ${esc(longDay(p.at))}</div>` : ""}
      ${p.empty ? `<b>Rien ne manque sur ce PC.</b>` : `<b>Ce qui manque sur ce PC</b>
        <div class="bkn">${n(p.names.length, "listes")}${n(p.items, "produits et tâches")}${n(p.files, "photos et documents")}${n(p.cards, "cartes")}</div>
        ${p.names.length ? `<div class="sec">LISTES AJOUTÉES</div>${p.names.map(x => `<div class="bkname" translate="no">${esc(x)}</div>`).join("")}` : ""}`}
      <div class="bkwhere left">${ic("lock", "#5d6680", 20)}<span>Rien n’est effacé ni remplacé.</span></div>
      ${p.empty ? `<button class="btn-line big" data-x="x">Fermer</button>` : `<button class="btn-grad big" data-x="add">${ic("download", "#fff", 24)}<span>Ajouter au PC</span></button>`}`, "backup");
    d.addEventListener("click", async e => {
      const b = e.target.closest("[data-x]"); if (!b) return;
      if (b.dataset.x === "x") return d.close();
      b.disabled = true;
      try { await LU.backup.apply(p); d.close(); render(); toast("Import terminé"); }
      catch (x) { console.warn("import", x); d.close(); say(x.code ? x.message : "Ce fichier ne peut pas être ouvert"); }
    });
  }
  // ------------------------------------------------------------ tickets de caisse (2.7.4), comme ui/ReceiptScreen.kt
  // texte lu dans le navigateur par Tesseract (fichiers dans ocr/, chargés seulement à la première lecture, rien envoyé en ligne)
  let tessP = null;
  function loadTess() {
    if (!tessP) tessP = new Promise((res, rej) => { const sc = document.createElement("script"); sc.src = "ocr/tesseract.min.js"; sc.onload = res; sc.onerror = () => { tessP = null; rej(new Error("ocr")); }; document.head.appendChild(sc); });
    return tessP;
  }
  async function pdfDoc(blob) {
    const pdfjs = await import(new URL("pdf/pdf.min.mjs", location.href).href);
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdf/pdf.worker.min.mjs", location.href).href;
    return pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;
  }
  /** 2.9.21 : texte contenu dans le PDF, avec sa place (vide si le PDF est scanné). */
  async function pdfText(doc) {
    const all = []; let y = 0;
    for (let i = 1; i <= doc.numPages; i++) {
      const pg = await doc.getPage(i), v = pg.getViewport({ scale: 1 });
      for (const t of (await pg.getTextContent()).items) {
        if (!t.str || !t.str.trim()) continue;
        const [x, by] = v.convertToViewportPoint(t.transform[4], t.transform[5]), h = t.height || 8;
        all.push({ text: t.str, left: x, top: by - h + y, right: x + t.width, bottom: by + y });
      }
      y += v.height;
    }
    return all;
  }
  const newCanvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  /** Pages à lire { w, h, piece(x, y, w, h, z) } en pixels réels (2.9.21), comme ImageCode.Page : pages d'un PDF (3 au plus) dessinées en grand… */
  async function pdfPages(doc) {
    const out = [];
    for (let i = 1; i <= Math.min(doc.numPages, 3); i++) {
      const pg = await doc.getPage(i), v = pg.getViewport({ scale: 1 }), k = Math.min(5, Math.max(1, 2400 / v.width));
      out.push({ w: Math.round(v.width * k), h: Math.round(v.height * k), piece: async (x, y, w, h, z) => {
        const c = newCanvas(w * z, h * z), g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
        await pg.render({ canvasContext: g, viewport: pg.getViewport({ scale: k * z, offsetX: -x * z, offsetY: -y * z }) }).promise;
        return c;
      } });
    }
    return out;
  }
  /** … ou image, tournée de rot degrés. */
  function imgPage(img, rot) {
    const W = rot ? img.height : img.width, H = rot ? img.width : img.height;
    return { w: W, h: H, piece: async (x, y, w, h, z) => {
      const c = newCanvas(w * z, h * z), g = c.getContext("2d");
      g.scale(z, z); g.translate(W / 2 - x, H / 2 - y); g.rotate(rot * Math.PI / 180); g.drawImage(img, -img.width / 2, -img.height / 2);
      return c;
    } };
  }
  const articles = b => LUReceipt.parse(LUReceipt.rows(b)).lines.length;
  /** Lit une page sans la réduire : où est le ticket (vue d'ensemble), puis morceau par morceau (comme ImageCode.readPage). */
  async function readPage(w, p) {
    const lines = async c => ((await w.recognize(c)).data.lines || []).map(l => ({ text: l.text.trim(), left: l.bbox.x0, top: l.bbox.y0, right: l.bbox.x1, bottom: l.bbox.y1 }));
    const slices = async (x0, x1, z) => {
      const all = [], step = Math.floor(1800 / z), over = Math.floor(200 / z);
      for (let y = 0; y < p.h; y += step) {
        const end = Math.min(y + step + over, p.h), last = y + step >= p.h;
        for (const b of await lines(await p.piece(x0, y, x1 - x0, end - y, z))) {
          const m = (b.top + b.bottom) / 2 / z; // une ligne n'est gardée que dans le morceau où elle est entière
          if ((y === 0 || m >= over / 2) && (last || m < step + over / 2)) all.push(Object.assign(b, { top: b.top + y * z, bottom: b.bottom + y * z }));
        }
      }
      return all;
    };
    let x0 = 0, x1 = p.w;
    if (p.w > 1400) {
      let k = Math.min(1, 2400 / Math.max(p.w, p.h));
      const wordy = bs => bs.filter(b => (b.text.match(/[\p{L}\p{N}]/gu) || []).length >= 4);
      let seen = wordy(await lines(await p.piece(0, 0, p.w, p.h, k)));
      if (seen.length < 8 && k < 1) { k = 1; seen = wordy(await slices(0, p.w, 1)); } // lettres trop petites vues de loin
      if (seen.length >= 8) {
        const l = seen.map(b => b.left / k).sort((a, b) => a - b), r = seen.map(b => b.right / k).sort((a, b) => a - b);
        const a = l[Math.floor(l.length / 20)], b = r[r.length - 1 - Math.floor(r.length / 20)], m = (b - a) * 0.15;
        x0 = Math.max(0, Math.floor(a - m)); x1 = Math.min(p.w, Math.ceil(b + m));
      }
    }
    // petit ticket sur la photo : lu agrandi, pour des lettres d'au moins 25 px environ (un ticket fait une quarantaine de signes de large)
    const z = Math.min(3, 1100 / (x1 - x0));
    return slices(x0, x1, z < 1.2 ? 1 : z);
  }
  /** Morceaux de texte du PDF ou de l'image ; la photo peut être de travers : on essaie aussi tournée d'un quart de tour. */
  async function ocrBoxes(blob, pdf) {
    const doc = pdf ? await pdfDoc(blob) : null, text = pdf ? await pdfText(doc).catch(() => []) : [];
    const read = LUReceipt.parse(LUReceipt.rows(text));
    if (read.lines.length >= 3 && read.total != null) return text;
    await loadTess();
    const base = new URL("ocr/", location.href).href;
    const w = await Tesseract.createWorker("fra", 1, { workerPath: base + "worker.min.js", corePath: base + "tesseract-core-lstm.wasm.js", langPath: base.replace(/\/$/, ""), gzip: true });
    try {
      if (pdf) {
        const all = []; let y = 0;
        for (const p of await pdfPages(doc)) {
          for (const b of await readPage(w, p)) all.push(Object.assign(b, { top: b.top + y, bottom: b.bottom + y }));
          y += p.h * 3;
        }
        return articles(all) >= read.lines.length ? all : text;
      }
      const img = await createImageBitmap(blob);
      let best = null, bestN = -1;
      for (const rot of [0, 90, 270]) {
        const boxes = await readPage(w, imgPage(img, rot)), n = articles(boxes);
        if (n > bestN) { best = boxes; bestN = n; }
        if (n >= 3) break;
      }
      return best;
    } finally { await w.terminate(); }
  }
  /** Enseigne dont le nom apparaît dans le texte du ticket (comme Stores.findIn), ou "". */
  function storeIn(text) {
    const t = " " + normalize(text).replace(/[^a-z0-9]+/g, " ") + " ";
    let best = "", bl = 0;
    for (const c of STORES) {
      if (!c.domain) continue;
      const n = normalize(c.name).replace(/[^a-z0-9]+/g, " ").trim(), w = n.split(" "), short = w[0].length === 1 ? w.slice(1).join(" ") : "";
      for (const k of [n, short]) if (k && k.length >= 3 && t.includes(" " + k + " ") && k.length > bl) { best = c.name; bl = k.length; }
    }
    return best;
  }
  async function readReceipt(st, t) {
    // ticket déjà rapproché : on reprend ses correspondances (pas de nouvelle lecture)
    if (st.matches[t.id]) { matchDialog(st.id, t.id, JSON.parse(JSON.stringify(st.matches[t.id])), true); return; }
    const b = await LU.ticketFile(st.id, t);
    if (!b) { toast("Document pas encore disponible : le téléphone qui l’a ajouté doit être en ligne."); return; }
    ui.reading = true; render(); toast("Lecture du ticket…");
    let boxes = null;
    try { boxes = await ocrBoxes(b, isPdf(t)); } catch { boxes = null; }
    ui.reading = false; render();
    if (!boxes) { toast("Lecture impossible dans ce navigateur."); return; }
    const r = LUReceipt.parse(LUReceipt.rows(boxes), n => guess(n) === "Fruits et légumes");
    if (!r.lines.length) { toast(isPdf(t) ? "Aucun article avec un prix n’a été lu dans ce document." : "Aucun article avec un prix n’a été lu. Reprenez le ticket en photo, de près, bien à plat et éclairé."); return; }
    const cur = curList() && curList().id === st.id ? curList() : st;
    const taken = new Set(Object.values(cur.matches || {}).flatMap(m => (m.rows || []).filter(x => x.v && x.it).map(x => x.it)));
    const cart = cur.items.filter(x => x.status === "cart" && !taken.has(x.id));
    const date = r.date || new Date(t.at).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
    const store = cur.store || storeIn(boxes.map(x => x.text).join(" "));
    const m = { d: date, s: store, rows: LUReceipt.matchRows(r, cart), sk: (r.skipped || []).map(l => ({ n: l.name, p: l.price, raw: l.raw || "", q: l.qty || 1 })) };
    if (r.total != null) m.tot = r.total;
    if (r.count != null) m.cnt = r.count;
    matchDialog(cur.id, t.id, m, false);
  }
  /** Euros à la française : 12,30 € (−0,50 € pour une remise). */
  function eur(d) { return money(Math.round(d * 100)); }
  const priceIn = p => { const c = Math.round(p * 100); return Math.floor(c / 100) + (lang() === "en" ? "." : ",") + String(c % 100).padStart(2, "0"); };
  /** 2.9.4 : nombre de pièces d'une ligne (1 pour un article pesé) et poids affiché « 0,850 kg ». */
  const pieces = ln => ln.w > 0 ? 1 : Math.max(1, ln.q || 1);
  const weightTxt = ln => { const g = Math.round(ln.w * 1000); return Math.floor(g / 1000) + (lang() === "en" ? "." : ",") + String(g % 1000).padStart(3, "0") + (ln.u === "l" ? " L" : " kg"); };
  const capS = v => String(v || "").replace(/^\s*\S/, c => c.toUpperCase());
  /** Enregistre et applique les correspondances (comme Repo.saveMatch) ; rend [validées, ajoutées, annulées]. */
  function saveMatch(listId, ticketId, m) {
    const L = S().lists[listId]; if (!L) return [0, 0, 0];
    const st = LU.state(L);
    let done = 0, added = 0, undone = 0;
    const withNote = (br, n) => br.includes(n) ? br : [...(br.trimEnd() ? [br.trimEnd()] : []), n].join("\n");
    const withoutNote = (br, n) => !n ? br : br.split("\n").filter(l => l.trim() !== n).join("\n").trimEnd();
    m.rows = m.rows.map(r0 => {
      let r = Object.assign({}, r0);
      const x = r.it ? st.items.find(i => i.id === r.it) : null;
      if (r.v && !r.on) { // annuler
        if (x) {
          // 2.9.4 : quantité d'avant le ticket remise (oq « 2|piece »)
          const oq = String(r.oq || "").split("|"), oqn = parseFloat(oq[0]);
          if (r.f) LU.deleteItem(listId, x.id); else LU.editItem(listId, x.id, { name: r.o || x.name, qty: isNaN(oqn) ? x.qty : oqn, unit: oq.length === 2 ? oq[1] : x.unit, brand: withoutNote(x.brand || "", r.no || "") });
          if ((st.prices || []).some(p => p.item === x.id && p.key === ticketId)) LU.setPrice(listId, x.id, ticketId, -1);
        }
        undone++;
        if (r.f) { delete r.it; r.f = false; } else r.l = r.o || r.l;
        r.v = false; delete r.o; delete r.a; delete r.no; delete r.oq;
      } else if (r.on && !r.v && r.ln) { // valider (2.7.11 : nom du côté coché ; prix et magasin toujours du ticket)
        const name = capS(String(LUReceipt.kept(r) || "").trim()) || capS(String(r.n || "").trim()) || r.ln.n;
        // 2.8.0 : le prix va dans « Derniers prix » (op price), plus dans la Description
        // 2.9.4 : quantité du ticket (paquets, ou poids d'un article pesé) ; 3.1.0 : prix d'un paquet, d'un kilo ou d'un litre
        if (r.it && x) r.ln = LUReceipt.inUnitOf(r.ln, x);
        const cents = Math.round(LUReceipt.each(r.ln) * 100), day = dayOfFr(m.d), pu = LUReceipt.unitOf(r.ln);
        if (r.it && x) {
          const [q, u] = r.ln.w > 0 ? [r.ln.w, r.ln.u === "l" ? "l" : "kg"] : [r.ln.q || 1, "piece"];
          LU.editItem(listId, x.id, { name, qty: q, unit: u, brand: x.brand || "" });
          if (q !== x.qty || u !== x.unit) r.oq = x.qty + "|" + x.unit; else delete r.oq;
          LU.setPrice(listId, x.id, ticketId, cents, day, m.s, pu);
          if (categoryOf(x) === OTHER) { const g = guess(r.ln.n); if (g) setCategory(name, g); }
          Object.assign(r, { v: true, o: x.name, a: name }); delete r.no; done++;
        } else {
          const id = LU.addItem(listId, r.ln.w > 0 ? { name, qty: r.ln.w, unit: r.ln.u === "l" ? "l" : "kg", brand: "" } : { name, qty: r.ln.q || 1, unit: "piece", brand: "" });
          LU.setStatus(listId, id, "cart");
          LU.setPrice(listId, id, ticketId, cents, day, m.s, pu);
          Object.assign(r, { it: id, f: true, n: name, v: true, a: name }); delete r.no; added++;
        }
      } else if (r.on && r.v && x && String(LUReceipt.kept(r) || "").trim() && String(LUReceipt.kept(r)).trim() !== r.a) { // validée, nom corrigé ou autre côté coché ensuite
        const name = capS(String(LUReceipt.kept(r)).trim());
        LU.editItem(listId, x.id, { name, qty: x.qty, unit: x.unit, brand: x.brand || "" }); r.a = name;
      } else if (LUReceipt.leftOnly(r) && x && String(r.l || "").trim() && String(r.l).trim() !== x.name) { // mon produit seul, renommé
        LU.editItem(listId, x.id, { name: capS(String(r.l).trim()), qty: x.qty, unit: x.unit, brand: x.brand || "" });
      }
      // validée dont le prix a été corrigé ici (seul endroit où un prix se modifie)
      if (r.on && r.v && r.ln && r.it) {
        const cur = (st.prices || []).find(p => p.item === r.it && p.key === ticketId), c = Math.round(LUReceipt.each(r.ln) * 100);
        if (cur && cur.cents !== c) LU.setPrice(listId, r.it, ticketId, c, dayOfFr(m.d), m.s, LUReceipt.unitOf(r.ln));
      }
      return r;
    });
    LU.setMatch(listId, ticketId, m);
    return [done, added, undone];
  }
  function matchSummary([done, added, undone]) {
    const pl = k => k > 1 ? "s" : "";
    const parts = [done ? `${done} validée${pl(done)}` : "", added ? `${added} produit${pl(added)} ajouté${pl(added)}` : "", undone ? `${undone} annulée${pl(undone)}` : ""].filter(Boolean);
    return "Correspondances : " + (parts.join(", ") || "enregistrées") + ".";
  }
  /**
   * Écran « Correspondances » (2.7.8), comme ui/ReceiptScreen.kt : Ma liste | case + probabilité | Ticket,
   * du plus probable au moins probable, déjà validées en vert en bas (décocher = annuler), textes modifiables,
   * case vide = choisir un élément resté seul, décocher une paire = la séparer. Coche verte en haut = enregistrer.
   */
  function matchDialog(listId, ticketId, m, again) {
    const rows = m.rows, sk = m.sk || [];
    const sumOn = () => rows.filter(r => r.on && r.ln).reduce((a, r) => a + r.ln.p, 0);
    const head = () => {
      const sum = sumOn(), eq = m.tot != null && Math.abs(m.tot - sum) < 0.005;
      return `<div class="rctot"><span>Cochées</span><b class="${eq ? "good" : ""}">${eur(sum)}</b></div>` +
        (m.tot != null ? `<div class="rctot"><span>Ticket${m.cnt != null ? ` (${m.cnt} articles)` : ""}</span><b class="${eq ? "good" : "bad"}">${eur(m.tot)}</b></div>` : `<div class="rctot muted">Total du ticket non lu</div>`);
    };
    // 2.7.11 (choix B) : coche dans la case du nom gardé (à gauche le mien, à droite celui du ticket), les 2 s'excluent
    const box = (i, side, on, label) => `<button class="mcb sm ${on ? "on" : ""}" data-cb="${i}" data-side="${side}" aria-label="${label}">${on ? ic("check", "#fff", 16) : ""}</button>`;
    const cell = (r, i, right) => {
      const pair = LUReceipt.isPair(r), keepL = pair && r.on && r.k === "L", keepT = r.on && !!r.ln && !keepL;
      if (!right) {
        if (r.it && !r.f) return `<div class="mc ${keepL ? "keep" : pair && r.on ? "lose" : ""}"><div class="mbox">${pair ? box(i, "L", keepL, "Garder mon nom") : ""}<div><input type="text" data-r="l" data-i="${i}" value="${esc(r.l || "")}" maxlength="120"></div></div></div>`;
        if (r.f) return `<div class="mc"><span class="muted">Nouveau produit</span></div>`;
        return `<button class="mc me" data-pick="L" data-i="${i}">Nouveau produit<br>(choisir…)</button>`;
      }
      if (!r.ln) return `<button class="mc me" data-pick="T" data-i="${i}">Pas sur le ticket<br>(choisir…)</button>`;
      return `<div class="mc ${pair && keepT ? "keep" : keepL ? "lose" : ""}"><div class="mbox"><div><input type="text" data-r="n" data-i="${i}" value="${esc(r.n || "")}" maxlength="120"><small class="pedit">${pieces(r.ln) > 1 ? pieces(r.ln) + " × " : r.ln.w > 0 ? weightTxt(r.ln) + " × " : ""}${lang() === "en" ? "€" : ""}<input type="text" inputmode="decimal" data-price="${i}" value="${priceIn(LUReceipt.each(r.ln))}" aria-label="Prix">${lang() === "en" ? "" : " €"}${pieces(r.ln) > 1 || r.ln.w > 0 ? `<span class="ptot" style="display:block">= ${eur(r.ln.p)}</span>` : ""}</small><small class="raw">${esc(r.ln.raw || "")}</small></div>${box(i, "T", keepT, pair ? "Garder le nom du ticket" : "Ajouter")}</div></div>`;
    };
    const line = i => {
      const r = rows[i], pair = LUReceipt.isPair(r);
      const pr = pair ? `<span class="mpr ${r.pr >= 80 ? "h" : r.pr >= 50 ? "m" : ""}">${r.pr} %</span>` : "";
      return `<div class="mrow ${r.v ? "val" : ""} ${!r.on && !LUReceipt.leftOnly(r) ? "off" : ""}">${cell(r, i, false)}<div class="mmid">${pr}</div>${cell(r, i, true)}</div>`;
    };
    const draw = () => {
      const order = rows.map((_, i) => i).sort((a, b) => LUReceipt.rank(rows[a]) - LUReceipt.rank(rows[b]));
      const todo = order.filter(i => !rows[i].v), val = order.filter(i => rows[i].v);
      let h = `<div class="mhd"><span>Ma liste</span><span></span><span>Ticket</span></div>`;
      if (todo.length) h += `<div class="msec">À valider · du plus probable au moins probable</div>` + todo.map(line).join("");
      if (val.length) h += `<div class="msec good">Déjà validées (${val.length}) · décocher = annuler</div>` + val.map(line).join("");
      const sum = sumOn();
      if (sk.length && !(m.tot != null && Math.abs(m.tot - sum) < 0.005)) h += `<div class="rcsec">Non pris en compte</div>` + sk.map((l, j) => `<div class="rcrow"><div class="rct"><small>${esc(l.raw || l.n)}</small><b>${eur(l.p)}${l.p < 0 ? " · remise" : ""}</b></div>${l.p > 0 ? `<button class="btn-line" data-add="${j}">Ajouter</button>` : ""}</div>`).join("");
      return h;
    };
    const sub = [m.s, m.d].filter(Boolean).join(" · ") + (again ? " · reprise" : "");
    const d = overlay(`<div class="dh"><h2>Correspondances<small class="muted" style="display:block;font-size:13px;font-weight:400">${esc(sub)}</small></h2><button class="icon-del" data-x="no" aria-label="Fermer">${ic("x", "#4a5370", 24)}</button></div>
      <div class="rchead">${head()}</div><div class="rclist">${draw()}</div>
      <div class="acts"><button class="btn-grad" data-x="ok">Valider les lignes cochées</button></div>`, "rcdlg");
    const list = d.querySelector(".rclist"), hd = d.querySelector(".rchead");
    const redraw = () => { list.innerHTML = draw(); hd.innerHTML = head(); };
    list.addEventListener("input", e => {
      // 2.8.0 : le prix se corrige ici, et seulement ici (il va dans « Derniers prix »)
      // 2.9.4 : en pièces, on corrige le prix d'UNE pièce ; la ligne garde son total
      if (e.target.dataset.price) {
        const v = parseFloat(e.target.value.replace(",", ".")); if (isNaN(v)) return;
        const ln = rows[+e.target.dataset.price].ln;
        if (ln.w > 0) { ln.up = v; ln.p = v * ln.w; } else ln.p = v * pieces(ln); hd.innerHTML = head();
        const t = e.target.parentElement.querySelector(".ptot"); if (t) t.textContent = "= " + eur(ln.p);
        return;
      }
      const k = e.target.dataset.r; if (!k) return; rows[+e.target.dataset.i][k] = capS(e.target.value);
    });
    list.addEventListener("click", e => {
      const cb = e.target.closest("[data-cb]");
      if (cb) {
        const i = +cb.dataset.cb, r = rows[i], side = cb.dataset.side;
        const mine = r.on && (!LUReceipt.isPair(r) || (r.k === "L" ? "L" : "T") === side);
        if (!mine) { r.on = true; if (side === "L") r.k = "L"; else delete r.k; }
        else if (r.v) r.on = false;
        else if (LUReceipt.isPair(r)) { rows.push({ l: "", ln: r.ln, n: r.n, pr: 0, on: false, v: false }); delete r.ln; delete r.k; r.n = ""; r.pr = 0; r.on = false; }
        else r.on = false;
        redraw(); return;
      }
      const pk = e.target.closest("[data-pick]");
      if (pk) {
        const i = +pk.dataset.i, right = pk.dataset.pick === "T";
        const cand = rows.map((r, j) => j).filter(j => j !== i && !rows[j].v && (right ? LUReceipt.rightOnly(rows[j]) : LUReceipt.leftOnly(rows[j])));
        const p = overlay(`<div class="dh"><h2>${right ? "Quel article du ticket ?" : "Quel produit de ma liste ?"}</h2><button class="icon-del" data-x="no" aria-label="Fermer">${ic("x", "#4a5370", 24)}</button></div>
          <div class="mpick">${cand.length ? cand.map(j => `<button data-j="${j}">${right ? esc(rows[j].n) + ` <small class="muted">· ${eur(rows[j].ln.p)}</small>` : esc(rows[j].l)}</button>`).join("") : `<div class="muted">Aucun élément resté seul.</div>`}</div>`);
        p.addEventListener("click", ev => {
          if (ev.target.closest('[data-x="no"]')) { p.close(); return; }
          const b = ev.target.closest("[data-j]"); if (!b) return;
          const j = +b.dataset.j, a = rows[i], c = rows[j];
          if (right) Object.assign(a, { ln: c.ln, n: c.n, pr: 100, on: true }); else Object.assign(a, { it: c.it, l: c.l, pr: 100, on: true });
          rows.splice(j, 1); p.close(); redraw();
        });
        return;
      }
      const b = e.target.closest("[data-add]"); if (!b) return;
      const l = sk.splice(+b.dataset.add, 1)[0];
      rows.push({ l: "", ln: l, n: LUReceipt.niceName(l.n) || "Article", pr: 0, on: true, v: false }); redraw();
    });
    d.addEventListener("click", e => {
      const b = e.target.closest("[data-x]"); if (!b || b.closest(".rclist")) return;
      const x = b.dataset.x; d.close();
      if (x === "ok") toast(matchSummary(saveMatch(listId, ticketId, m)));
    });
  }
  async function attach(files) {
    const st = curList(); if (!st) return;
    for (const f of files) {
      if (f.size > 10 * 1024 * 1024) { toast(`« ${f.name} » dépasse 10 Mo.`); continue; }
      await LU.addTicket(st.id, f);
    }
  }
  app.addEventListener("change", e => { if (e.target.id === "file") attach([...e.target.files]); });
  // recherche dans les notes : seul le contenu de la page Notes est redessiné
  function drawNotes() {
    const b = document.getElementById("notesbody"), o = document.getElementById("occ"); if (!b) return null;
    b.innerHTML = notesBody(lists()); if (o) o.innerHTML = ui.occHtml;
    return b;
  }
  app.addEventListener("input", e => { if (e.target.id === "nq") { ui.nq = e.target.value; ui.occ = 0; drawNotes(); } });
  // occurrence suivante / précédente (2.6.7) : la carte de l'occurrence en cours vient à l'écran
  function moveOcc(d) {
    if (!ui.occN) return;
    ui.occ = ((ui.occ || 0) + d + ui.occN) % ui.occN;
    const b = drawNotes(); if (!b) return;
    const c = b.querySelector("mark.cur") || b.querySelector(".ncard.cur"); if (c) c.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  app.addEventListener("keydown", e => { if (e.target.id === "nq" && e.key === "Enter") { e.preventDefault(); moveOcc(e.shiftKey ? -1 : 1); } });

  /** Section (type) d'une liste, et de la cible d'un dépôt sur l'écran Listes. */
  const kindOfList = id => { const L = S().lists[id]; return L ? LU.state(L).kindKey : null; };
  function dropKind(t) {
    if (t.dataset.list) return kindOfList(t.dataset.list);
    if (t.dataset.sec) return t.dataset.sec;
    const kd = t.closest("[data-kind]"); if (kd) return kd.dataset.kind;
    const grp = t.closest(".grp"), one = grp && grp.querySelector("[data-list]");
    return one ? kindOfList(one.dataset.list) : null;
  }
  // page Notes (2.7.10) : une case de l'aperçu se coche sans ouvrir la note (rangée comme Google Keep)
  app.addEventListener("click", e => {
    const p = e.target.closest && e.target.closest(".ncard .ntx .pre.ck"); if (!p || (ui.nq || "").trim()) return;
    e.stopPropagation(); e.preventDefault();
    const id = p.closest(".ncard").dataset.list, L = S().lists[id], st = L && LU.state(L);
    if (!st || isLocked(id)) return;
    const r = MD.toggleCheck(st.text, +p.dataset.at); if (r) { LU.setNoteText(id, r.t); render(); }
  }, true);
  // glisser-déposer : produits (ordre personnel, changement de catégorie), catégories, fichiers
  app.addEventListener("dragstart", e => {
    const r = e.target.closest && e.target.closest("[data-item],[data-catdrag],[data-list],[data-grpdrag]"); if (!r) return;
    dragging = r.dataset.item ? { item: r.dataset.item, due: r.dataset.due } : r.dataset.list ? { list: r.dataset.list } : r.dataset.grpdrag ? { grp: r.dataset.grpdrag, note: !!r.closest('[data-kind="note"]') } : { cat: r.dataset.catdrag };
    e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", "x");
  });
  app.addEventListener("dragend", () => { dragging = null; document.querySelectorAll(".drag-over").forEach(x => x.classList.remove("drag-over")); if (renderPending) { renderPending = false; render(); } });
  app.addEventListener("dragover", e => {
    const drop = e.target.closest && e.target.closest("#drop");
    if (drop && !dragging) { e.preventDefault(); drop.classList.add("over"); return; }
    if (!dragging) return;
    if (dragging.list || dragging.grp) {
      const t = e.target.closest(dragging.list ? "[data-list],.gh,.sec" : ".grp,.ngrp"); if (!t) return;
      // 2.7.9 : une liste reste dans sa section (pas de dépôt dans une autre section)
      if (dragging.list && dropKind(t) !== kindOfList(dragging.list)) { document.querySelectorAll(".drag-over").forEach(x => x.classList.remove("drag-over")); return; }
      e.preventDefault();
      document.querySelectorAll(".drag-over").forEach(x => x.classList.remove("drag-over"));
      (t.matches(".grp,.ngrp") ? t.querySelector(".gh") : t).classList.add("drag-over");
      return;
    }
    const t = e.target.closest(dragging.item ? "[data-item],.cat" : ".cat"); if (!t) return;
    e.preventDefault();
    document.querySelectorAll(".drag-over").forEach(x => x.classList.remove("drag-over"));
    (t.matches("[data-item]") ? t : t.querySelector(".ch")).classList.add("drag-over");
  });
  app.addEventListener("dragleave", e => { const d = e.target.closest && e.target.closest("#drop"); if (d) d.classList.remove("over"); });
  app.addEventListener("drop", e => {
    const drop = e.target.closest && e.target.closest("#drop");
    if (drop && !dragging) { e.preventDefault(); drop.classList.remove("over"); attach([...e.dataTransfer.files]); return; }
    if (!dragging) return;
    e.preventDefault();
    const st = curList(); const d = dragging; dragging = null;
    if (d.list) {
      const t0 = e.target.closest("[data-list],.gh,.sec");
      if (!t0 || dropKind(t0) !== kindOfList(d.list)) { render(); return; }
      // écran Listes : déplacer une liste (avant celle visée), la ranger dans un groupe ou l'en sortir
      const l = JSON.parse(JSON.stringify(lay()));
      const target = e.target.closest("[data-list]"), gh = e.target.closest(".gh"), sec = e.target.closest(".sec");
      const ids = arranged(lists()).map(x => x.id).filter(x => x !== d.list);
      let at = target ? ids.indexOf(target.dataset.list) : ids.length; if (at < 0) at = ids.length;
      ids.splice(at, 0, d.list); l.order = ids;
      const before = groupOf(d.list);
      // 2.9.30 : une note passe d'un groupe à l'autre (sur une note : devant elle ; sur le nom d'un groupe : à la fin)
      if (kindOfList(d.list) === "note") { LU.setLay(l); setNoteGroup(d.list, gh ? gh.parentElement.dataset.grp : target ? noteGroupOf(target.dataset.list) : MAIN); render(); return; }
      const g = gh ? gh.parentElement.dataset.grp : target ? groupOf(target.dataset.list) : sec ? null : before;
      if (g) { l.groupOf[d.list] = g; l.closed = (l.closed || []).filter(x => x !== g); } else delete l.groupOf[d.list]; // 3.0.0 : le groupe d'arrivée s'ouvre
      LU.setLay(l); if (before && !g) flashIds([d.list]);
    } else if (d.grp) {
      const sec = e.target.closest(".grp,.ngrp");
      // 2.9.32 : groupes de notes, « Principales » compris ; vers le bas, le groupe se pose après celui visé, vers le haut avant
      if (sec && (sec.dataset.kind === "note") === !!d.note) {
        const ns = lists().filter(l => l.isNote), page = sec.matches(".grp") && d.note;
        const vis = !d.note ? lay().groups : page ? noteGroups(ns).sort((a, b) => (b === ui.ntop) - (a === ui.ntop)) : noteGroups(ns);
        moveGroup(d.grp, sec.dataset.grp, vis, d.note);
        if (page) { ui.ntop = null; saveUi(); }
      }
    } else if (d.item && st) {
      const target0 = e.target.closest("[data-item]"), sec = e.target.closest(".cat");
      // tri par Objectif : on déplace seulement parmi les éléments de la même date (comme le téléphone)
      const target = target0 && d.due != null && target0.dataset.due !== d.due ? null : target0;
      if (d.due != null && !target) { render(); return; }
      const all = mine(st.id, st.items).map(x => x.id).filter(x => x !== d.item);
      let at = target ? all.indexOf(target.dataset.item) : -1;
      if (target && target.dataset.item === d.item) { render(); return; }
      if (at < 0) at = all.length;
      all.splice(at, 0, d.item);
      S().order[st.id] = all;
      const x = st.items.find(i => i.id === d.item);
      if (!st.isTodo && x && sec && sec.dataset.cat && sec.dataset.cat !== categoryOf(x)) setCategory(x.name, sec.dataset.cat);
      LU.save();
    } else if (d.cat) {
      const sec = e.target.closest(".cat"); if (sec && sec.dataset.cat && sec.dataset.cat !== d.cat) {
        const l = cats().filter(c => c !== d.cat); l.splice(l.indexOf(sec.dataset.cat), 0, d.cat); S().cats = l; LU.save();
      }
    }
    render();
  });

  // ------------------------------------------------------------ ListUp Pro (comme ui/ProScreen.kt et data/Pro.kt)
  // Le PC suit son téléphone : pas d'achat ni de code ici, mêmes limites et mêmes fenêtres.
  const PRO_TEXT = {
    items: "15 articles au maximum par liste de courses dans la version gratuite.",
    cards: "2 cartes de fidélité au maximum dans la version gratuite.",
    people: "3 personnes au maximum par liste dans la version gratuite.",
    shop: "2 Shopping lists au maximum dans la version gratuite.",
    action: "2 Action listes au maximum dans la version gratuite.",
    note: "2 notes au maximum dans la version gratuite.",
  };
  /** true si la limite gratuite bloque (la fenêtre « Limite gratuite » s'ouvre). what : list (arg = type), item ou invite (arg = liste), card. */
  function proBlocked(what, arg) {
    const k = LU.proLimit(what, arg); if (!k) return false;
    limitDialog(k); return true;
  }
  function limitDialog(k) {
    const t = PRO_TEXT[k.startsWith("lists:") ? k.slice(6) : k] || PRO_TEXT.shop;
    const d = dialog(`<div class="dh"><button class="icon-del" data-x="cancel" aria-label="Fermer" title="Fermer">${ic("x", "#4a5370", 24)}</button><h2>Limite gratuite</h2></div>
      <div style="display:flex;gap:12px;align-items:center"><span style="flex:none;width:46px;height:46px;border-radius:14px;background:#e4e9fa;display:flex;align-items:center;justify-content:center">${ic("lock", BLUE, 24)}</span><span style="font-size:16px">${esc(t)}</span></div>
      ${k.startsWith("lists:") ? `<div style="font-size:13px;color:#3a4362">Les listes où l’on vous a invité ne comptent pas.</div>` : ""}
      <button class="btn-grad" data-x="pro" style="height:52px;width:100%">Passer à ListUp Pro</button>`);
    d.addEventListener("click", e => {
      const b = e.target.closest("[data-x]"); if (!b) return;
      if (b.dataset.x === "cancel") close();
      if (b.dataset.x === "pro") { close(); proView(); }
    });
  }
  /** Fenêtre « ListUp Pro » : même tableau que le téléphone ; l'achat se fait sur le téléphone. */
  function proView() {
    const pro = LU.isPro();
    const rows = [["Listes par type", "2"], ["Articles par liste de courses", "15"], ["Personnes par liste", "3"], ["Cartes de fidélité", "2"], ["Version PC", "✓"], ["Partage et synchro", "✓"]];
    const d = overlay(`<div class="dh"><button class="icon-del" data-x="cancel" aria-label="Fermer" title="Fermer">${ic("x", "#4a5370", 24)}</button><h2 style="text-align:center">ListUp Pro</h2></div>
      <div style="background:#fff;border-radius:16px;padding:6px 14px;border:1px solid #dfe4f0">
        <div style="display:grid;grid-template-columns:minmax(0,1fr) 70px 70px;align-items:center;height:36px;font-size:13px;font-weight:600;color:#3a4362"><span></span><span style="text-align:center">Gratuit</span><span style="text-align:center;color:${BLUE}">Pro</span></div>
        ${rows.map(([l, f]) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) 70px 70px;align-items:center;min-height:42px;border-top:1px solid #dfe4f0;font-size:13px"><span>${esc(l)}</span><span style="text-align:center;font-weight:600;color:#3a4362">${f}</span><span style="text-align:center;font-weight:700;color:${BLUE};font-size:16px">${f === "✓" ? "✓" : "∞"}</span></div>`).join("")}
      </div>
      ${pro ? `<div style="background:#e4e9fa;border-radius:16px;padding:16px;display:flex;gap:12px;align-items:center;color:${BLUE};font-weight:600;font-size:16px">${ic("check", BLUE, 24)}<span>Pro, grâce à votre téléphone.</span></div>`
        : `<div style="background:#fff;border-radius:16px;padding:14px;display:flex;gap:14px;align-items:center;border:1px solid #dfe4f0"><span style="font-size:16px">L’achat se fait sur le téléphone (achat unique, à vie). Le PC passe en Pro tout seul.</span></div>`}`);
    d.style.maxWidth = "460px";
    d.addEventListener("click", e => { if (e.target.closest("[data-x='cancel']")) d.close(); });
  }
  /** Ligne « Passer à ListUp Pro » de la page Paramètres (version gratuite seulement, comme ProAboutRow). */
  function proAboutRow() {
    return `<button class="arow" data-x="pro" style="background:var(--grad);border-color:transparent"><span style="flex:1;text-align:left">Passer à ListUp Pro</span>${ic("chevr", "#fff", 22)}</button>`;
  }
  // ------------------------------------------------------------ démarrage
  LU.on(render);
  applyLang();
  LU.onLinked = () => { toast("PC relié."); render(); checkImport(); };
  LU.onUnlinked = () => location.reload();
  setInterval(() => { if (!modal.innerHTML && !menuEl) render(); }, 60000); // surlignages qui s'éteignent
  render();
  LU.start();
  if (S() && S().ident) checkImport();
})();
