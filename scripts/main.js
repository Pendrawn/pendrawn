/**
 * Pendrawn — Engraved Estate Maps (cartes de domaines gravées)
 * Opens the estate map editor in a Foundry window, stores the editable map in the scene (flag)
 * and applies the exported image as the scene (level) background.
 * System agnostic: works with any game system.
 */
const ID = "pendrawn";
const FLAG = "map";
const SOCKET = `module.${ID}`;
const pending = new Map();
const L = (k, d) => game.i18n.format(`EEM.${k}`, d ?? {});
const S = k => game.settings.get(ID, k);

const FP = () => foundry.applications?.apps?.FilePicker?.implementation ?? globalThis.FilePicker;
const slugify = s => (s || "estate").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "estate";
const norm = t => (t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const toSrc = v => {
  if (!v) return null;
  if (typeof v === "object") v = v.img || v.src || v.value || "";
  v = String(v); const m = v.match(/src=["']([^"']+)/); if (m) v = m[1]; v = v.trim();
  if (!/\.(png|jpe?g|webp|svg|gif|avif)(\?|$)/i.test(v) && !v.startsWith("data:")) return null;
  if (!/^(https?:|data:|\/)/.test(v)) v = "/" + v;
  return v;
};

/* ---------- settings ---------- */
function registerSettings() {
  game.settings.register(ID, "uploadFolder", {
    name: "EEM.Settings.UploadFolder.Name", hint: "EEM.Settings.UploadFolder.Hint",
    scope: "world", config: true, type: String, default: "assets/pendrawn"
  });
  game.settings.register(ID, "heraldryPages", {
    name: "EEM.Settings.HeraldryPages.Name", hint: "EEM.Settings.HeraldryPages.Hint",
    scope: "world", config: true, type: String, default: "Heraldry, Coat of arms, Blason, Armoiries, Wappen"
  });
  game.settings.register(ID, "heraldryField", {
    name: "EEM.Settings.HeraldryField.Name", hint: "EEM.Settings.HeraldryField.Hint",
    scope: "world", config: true, type: String, default: ""
  });
  game.settings.register(ID, "sceneSize", {
    name: "EEM.Settings.SceneSize.Name", hint: "EEM.Settings.SceneSize.Hint",
    scope: "world", config: true, type: Boolean, default: true
  });
}

/* ---------- image: upload and scene background ---------- */
async function uploadAndSet(scene, dataUrl) {
  const F = FP(), dir = (S("uploadFolder") || "assets/pendrawn").replace(/^\/+|\/+$/g, "");
  // create every level of the folder (createDirectory is not recursive)
  let acc = "";
  for (const part of dir.split("/")) { acc = acc ? `${acc}/${part}` : part; try { await F.createDirectory("data", acc, {}); } catch (e) { /* exists */ } }
  const name = `${slugify(scene.name)}-${Date.now()}.webp`;
  const blob = await (await fetch(dataUrl)).blob();
  const file = new File([blob], name, { type: "image/webp" });
  const res = await F.upload("data", dir, file, {}, { notify: false });
  if (res === false || res?.status === "error") throw new Error(res?.message || L("Error.UploadRefused"));
  const path = res?.path ?? `${dir}/${name}`;
  let w = 2400, h = 1600;
  try { const bmp = await createImageBitmap(blob); w = bmp.width; h = bmp.height; bmp.close?.(); } catch (e) { /* default size */ }
  await setBackground(scene, path, w, h);
  return path;
}

async function setBackground(scene, path, w = 2400, h = 1600) {
  if (S("sceneSize") && (scene.width !== w || scene.height !== h)) await scene.update({ width: w, height: h });
  const level = scene.levels?.contents?.[0];
  if (level) await scene.updateEmbeddedDocuments("Level", [{ _id: level.id, "background.src": path }]);
  else await scene.update({ "background.src": path });
}

/* ---------- relay through the GM when the player cannot upload ---------- */
function askGM(scene, dataUrl) {
  const gm = game.users.activeGM;
  if (!gm) return Promise.reject(new Error(L("Error.NoGM")));
  const reqId = foundry.utils.randomID();
  return new Promise((resolve, reject) => {
    pending.set(reqId, { resolve, reject });
    game.socket.emit(SOCKET, { action: "apply", reqId, sceneId: scene.id, userId: game.user.id, dataUrl });
    setTimeout(() => { if (pending.delete(reqId)) reject(new Error(L("Error.GMTimeout"))); }, 60000);
  });
}

function onSocket(msg) {
  if (!msg) return;
  if (msg.action === "applied" && msg.to === game.user.id) {
    const p = pending.get(msg.reqId); if (!p) return;
    pending.delete(msg.reqId);
    msg.ok ? p.resolve(msg.info) : p.reject(new Error(msg.info));
    return;
  }
  if (msg.action === "apply" && game.user.isGM && game.users.activeGM?.id === game.user.id) {
    const reply = (ok, info) => game.socket.emit(SOCKET, { action: "applied", reqId: msg.reqId, to: msg.userId, ok, info });
    const scene = game.scenes.get(msg.sceneId), user = game.users.get(msg.userId);
    if (!scene || !user || !scene.testUserPermission(user, "OWNER")) return reply(false, L("Error.NotOwner"));
    uploadAndSet(scene, msg.dataUrl).then(p => reply(true, p)).catch(e => reply(false, e.message));
  }
}

/* ---------- API used by the editor (same-origin iframe) ---------- */
const api = {
  /** Coats of arms offered in the editor: journal pages with a configured name, and an optional actor field. */
  heraldry(id) {
    const scene = game.scenes.get(id);
    const owners = scene ? game.users.filter(u => !u.isGM && scene.testUserPermission(u, "OWNER")) : [];
    const keys = owners.flatMap(u => [norm(u.name), norm(u.character?.name)]).filter(Boolean);
    const pageNames = (S("heraldryPages") || "").split(/[,;]/).map(norm).filter(Boolean);
    const out = [];
    if (pageNames.length) for (const j of game.journal) {
      if (!j.visible) continue;
      const pg = j.pages.find(p => pageNames.includes(norm(p.name))); if (!pg) continue;
      let src = pg.type === "image" ? pg.src : null;
      if (!src) { const m = (pg.text?.content || "").match(/<img[^>]+src=["']([^"']+)/); if (m) src = m[1]; }
      src = toSrc(src); if (!src) continue;
      const nj = norm(j.name);
      out.push({ name: j.name, src, rank: keys.some(k => nj.includes(k)) ? 0 : 2 });
    }
    const field = (S("heraldryField") || "").trim();
    if (field) for (const a of game.actors) {
      if (!a.visible) continue;
      const src = toSrc(foundry.utils.getProperty(a, field)); if (!src) continue;
      const mine = keys.includes(norm(a.name)) || owners.some(u => u.character?.id === a.id);
      out.push({ name: a.name, src, rank: mine ? 0 : a.hasPlayerOwner ? 1 : 2 });
    }
    return out.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));
  },
  sceneName: id => game.scenes.get(id)?.name ?? "",
  loadMap(id) {
    const raw = game.scenes.get(id)?.getFlag(ID, FLAG);
    if (!raw) return null;
    try { return typeof raw === "string" ? JSON.parse(raw) : foundry.utils.deepClone(raw); } catch (e) { return null; }
  },
  async saveMap(id, map) {
    const scene = game.scenes.get(id);
    if (!scene?.isOwner) throw new Error(L("Error.NotOwner"));
    await scene.setFlag(ID, FLAG, JSON.stringify(map));
    return true;
  },
  async applyMap(id, map, dataUrl) {
    const scene = game.scenes.get(id);
    if (!scene?.isOwner) throw new Error(L("Error.NotOwner"));
    await api.saveMap(id, map);
    if (game.user.isGM || game.user.can("FILES_UPLOAD")) {
      try { return await uploadAndSet(scene, dataUrl); }
      catch (e) { if (game.user.isGM) throw e; console.warn(`${ID} | direct upload refused, relaying through the GM`, e); }
    }
    return askGM(scene, dataUrl);
  },
  open(sceneId) {
    const scene = game.scenes.get(sceneId ?? canvas.scene?.id);
    if (!scene) return ui.notifications.warn(L("Warn.NoScene"));
    if (!scene.isOwner) return ui.notifications.warn(L("Error.NotOwner"));
    const existing = foundry.applications.instances?.get(`pendrawn-${scene.id}`);
    if (existing) return existing.bringToFront?.() ?? existing.render(true);
    new EstateEditor({ id: `pendrawn-${scene.id}`, sceneId: scene.id }).render(true);
  }
};

/* ---------- editor window ---------- */
let EstateEditor;
function defineApp() {
  const { ApplicationV2 } = foundry.applications.api;
  EstateEditor = class extends ApplicationV2 {
    static DEFAULT_OPTIONS = {
      classes: ["pendrawn-editor"],
      window: { title: "EEM.Title", icon: "fa-solid fa-map-location-dot", resizable: true },
      position: { width: Math.min(1500, window.innerWidth - 80), height: Math.min(950, window.innerHeight - 60) }
    };
    constructor(options = {}) { super(options); this.sceneId = options.sceneId; }
    get title() { return `${L("Title")} — ${game.scenes.get(this.sceneId)?.name ?? ""}`; }
    async _renderHTML() {
      const f = document.createElement("iframe");
      f.dataset.scene = this.sceneId;
      // Some servers (proxies) send .html as text/plain: load the source and inject it as srcdoc.
      const base = new URL(`modules/${ID}/editor/`, document.baseURI).href;
      try {
        const html = await (await fetch(base + "index.html", { cache: "no-cache" })).text();
        f.srcdoc = html.replace(/<head>/i, `<head><base href="${base}">`);
      } catch (e) { f.src = `${base}index.html?scene=${encodeURIComponent(this.sceneId)}`; }
      f.style.cssText = "width:100%;height:100%;border:0;display:block;background:#e4d8bc";
      return f;
    }
    _replaceHTML(result, content) {
      if (content.querySelector("iframe")) return; // do not reload the editor on every render
      content.style.padding = "0";
      content.replaceChildren(result);
    }
  };
}

/* ---------- a player's estates: scenes they own (the GM sees everything) ---------- */
const myEstates = () => game.scenes.filter(s => !game.user.isGM && s.testUserPermission(game.user, "OWNER"));
async function openMine() {
  if (game.user.isGM || canvas?.scene?.isOwner) return api.open();
  const mine = myEstates();
  if (!mine.length) return ui.notifications.warn(L("Warn.NoEstate"));
  if (mine.length === 1) return api.open(mine[0].id);
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const id = await foundry.applications.api.DialogV2.prompt({
    window: { title: L("Title"), icon: "fa-solid fa-map-location-dot" },
    content: `<div class="form-group"><label>${esc(L("Estate"))}</label><select name="scene">${mine.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join("")}</select></div>`,
    ok: { label: L("Open"), callback: (ev, btn) => btn.form.elements.scene.value }, rejectClose: false
  });
  if (id) api.open(id);
}

/* ---------- map owner: Foundry v14 no longer offers "Configure Ownership" for scenes ---------- */
/** Give a scene to a player (userId, or "" for nobody); others = true lets the other players see it. */
api.setOwner = async (id, userId, others = false) => {
  const scene = game.scenes.get(id);
  if (!scene || !game.user.isGM) return;
  const L0 = CONST.DOCUMENT_OWNERSHIP_LEVELS, own = { default: others ? L0.LIMITED : L0.NONE };
  for (const [k, v] of Object.entries(scene.ownership)) if (k !== "default" && game.users.get(k)?.isGM) own[k] = v;
  if (userId) own[userId] = L0.OWNER;
  await scene.update({ ownership: own }, { diff: false, recursive: false });
};
async function ownerDialog(id) {
  const scene = game.scenes.get(id); if (!scene) return;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const players = game.users.filter(u => !u.isGM).sort((a, b) => a.name.localeCompare(b.name));
  const cur = players.find(u => scene.testUserPermission(u, "OWNER"))?.id ?? "";
  const seen = (scene.ownership.default ?? 0) >= CONST.DOCUMENT_OWNERSHIP_LEVELS.LIMITED;
  const res = await foundry.applications.api.DialogV2.prompt({
    window: { title: `${L("Owner.Title")} — ${scene.name}`, icon: "fa-solid fa-user-shield" },
    content: `<div class="form-group"><label>${esc(L("Owner.Player"))}</label><select name="user"><option value="">${esc(L("Owner.Nobody"))}</option>${players.map(u => `<option value="${u.id}"${u.id === cur ? " selected" : ""}>${esc(u.name)}${u.character ? " — " + esc(u.character.name) : ""}</option>`).join("")}</select></div>
      <div class="form-group"><label>${esc(L("Owner.Others"))}</label><input type="checkbox" name="others"${seen ? " checked" : ""}></div>
      <p class="hint">${esc(L("Owner.Hint"))}</p>`,
    ok: { label: L("Owner.Apply"), callback: (ev, btn) => ({ user: btn.form.elements.user.value, others: btn.form.elements.others.checked }) },
    rejectClose: false
  });
  if (res) { await api.setOwner(id, res.user, res.others); ui.notifications.info(L("Owner.Done")); }
}

/* ---------- scene controls button ---------- */
Hooks.on("getSceneControlButtons", controls => {
  // visible to the GM, and to any player who owns at least one estate, whatever scene is shown
  const visible = game.user.isGM || myEstates().length > 0;
  const tool = {
    name: "pendrawnMap", title: "EEM.Button", icon: "fa-solid fa-map-location-dot",
    button: true, visible, order: 99,
    onChange: () => openMine(), onClick: () => openMine()
  };
  if (Array.isArray(controls)) controls.find(c => c.name === "token")?.tools.push(tool);
  else { const t = controls.tokens ?? controls.token; if (t?.tools) t.tools.pendrawnMap = tool; }
});

/* ---------- right-click on a scene (scene directory) ---------- */
function sceneEntry(options) {
  const idOf = li => (li?.dataset ?? li?.[0]?.dataset ?? {}).entryId ?? (li?.dataset ?? li?.[0]?.dataset ?? {}).documentId;
  options.push({
    name: "EEM.Button", label: "EEM.Button", icon: '<i class="fa-solid fa-map-location-dot"></i>',
    condition: li => !!game.scenes.get(idOf(li))?.isOwner, visible: li => !!game.scenes.get(idOf(li))?.isOwner,
    callback: li => api.open(idOf(li)), onClick: (ev, li) => api.open(idOf(li ?? ev?.currentTarget))
  });
  options.push({
    name: "EEM.Owner.Menu", label: "EEM.Owner.Menu", icon: '<i class="fa-solid fa-user-shield"></i>',
    condition: () => game.user.isGM, visible: () => game.user.isGM,
    callback: li => ownerDialog(idOf(li)), onClick: (ev, li) => ownerDialog(idOf(li ?? ev?.currentTarget))
  });
}
Hooks.on("getSceneContextOptions", (app, options) => sceneEntry(options));        // v13+
Hooks.on("getSceneDirectoryEntryContext", (html, options) => sceneEntry(options)); // v12

/* ---------- button in the scene configuration header ---------- */
Hooks.on("getHeaderControlsSceneConfig", (app, controls) => {
  if (!app.document?.isOwner) return;
  controls.push({ icon: "fa-solid fa-map-location-dot", label: "EEM.Button", action: "pendrawnMap",
    onClick: () => api.open(app.document.id), onclick: () => api.open(app.document.id) });
});

Hooks.once("init", () => {
  registerSettings();
  defineApp();
  game.modules.get(ID).api = api;
});
Hooks.once("ready", () => game.socket.on(SOCKET, onSocket));
Hooks.on("canvasReady", () => ui.controls?.render?.());
