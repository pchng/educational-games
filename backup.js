"use strict";

// Run interrupted-restore recovery before the game, garden or gem inventory reads storage.
const storageKey = "wonder-patch.v1";
const gardenKey = "wonder-patch.garden.v1";
const gemstoneKey = "wonder-patch.gemstones.v1";
const saveKeys = [storageKey, gardenKey, gemstoneKey];
const recoveryKey = "wonder-patch.pre-restore.v1";
const pendingKey = "wonder-patch.restore-pending.v1";
const maxBackupBytes = 256 * 1024;
let recoveryError = false;

function rawSave() {
  return saveKeys.map(key => localStorage.getItem(key));
}

function recoverPreviousSave() {
  const previous = JSON.parse(localStorage.getItem(recoveryKey));
  if (!Array.isArray(previous?.slots) || previous.slots.length !== saveKeys.length ||
      !previous.slots.every(value => value === null || typeof value === "string")) throw Error("Invalid recovery copy.");
  previous.slots.forEach((value, i) => {
    if (value === null) localStorage.removeItem(saveKeys[i]);
    else localStorage.setItem(saveKeys[i], value);
  });
  localStorage.removeItem(pendingKey);
}

try {
  if (localStorage.getItem(pendingKey)) recoverPreviousSave();
} catch {
  recoveryError = true;
}

const backupRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
const backupCount = value => Number.isSafeInteger(value) && value >= 0;

function validBackupRound(key, round) {
  if (key === "journey") return validJourney(round);
  if (key === subtractionKey) return isValidRound(round, {min:0,max:19}, 3) &&
    round.problems.every(([a,b]) => a >= 2 && b < a && b < 10);
  const [level, step, ...rest] = key.split("/");
  return Object.hasOwn(levels, level) && !rest.length &&
    (step === undefined || Object.hasOwn(levels[level].steps, step)) && isValidRound(round, levels[level]);
}

function validateBackup(data) {
  if (data?.format !== "wonder-patch" || data.version !== 1) throw Error("This backup format is not supported.");
  const {player, garden, gems} = data;
  const known = new Set(figures.map(f => f.id));
  const validCounts = counts => backupRecord(counts) && Object.entries(counts).every(([key,n]) =>
    gameBadges.some(([id]) => id === key) && backupCount(n));
  if (!backupRecord(player) || !backupCount(player.stars) || !backupCount(player.coins) ||
      typeof player.soundEnabled !== "boolean" || !Array.isArray(player.owned) ||
      !player.owned.every(id => known.has(id)) || new Set(player.owned).size !== player.owned.length ||
      (player.gardenFacts !== undefined && !validGardenFacts(player.gardenFacts)) ||
      !backupRecord(player.rounds) || !Object.entries(player.rounds).every(([key,r]) => validBackupRound(key,r)) ||
      !validCounts(player.achievements?.daily) || !validCounts(player.achievements?.lifetime) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(player.achievements.day) ||
      !backupRecord(garden) || !Object.entries(garden).every(([id,n]) =>
        player.owned.includes(id) && backupCount(n) && n < gardenSize) ||
      new Set(Object.values(garden)).size !== Object.keys(garden).length ||
      !backupRecord(gems) || !Object.entries(gems).every(([id,n]) => gemstones.includes(id) && backupCount(n))) {
    throw Error("This backup contains incomplete or unsupported game data.");
  }
  return data;
}

function snapshot(player = progress, garden = placements, gems = gemCounts) {
  return validateBackup({format:"wonder-patch", version:1, player, garden, gems});
}

// Prefer the saved bytes: another open tab may have advanced a round since this one loaded.
function savedSnapshot(slots) {
  const [rawPlayer, rawGarden, rawGems] = slots.map(value => value === null ? null : JSON.parse(value));
  let player = progress;
  if (rawPlayer !== null) {
    player = {
      coins: rawPlayer.stars, owned: [], rounds: {}, soundEnabled: true,
      achievements: readAchievements(), ...rawPlayer
    };
  }
  return snapshot(player, rawGarden ?? placements, rawGems ?? gemCounts);
}

function currentSnapshot() {
  let slots;
  try { slots = rawSave(); } catch { return snapshot(); }
  return savedSnapshot(slots);
}

function summary(data) {
  const gems = Object.values(data.gems).reduce((a,b) => a+b, 0);
  return data.player.stars + " stars, " + data.player.coins + " coins, " + data.player.owned.length +
    " collectibles, " + gems + " gemstones.";
}

function backupFileText() {
  return JSON.stringify(currentSnapshot());
}

async function makeBackupUrl() {
  let bytes = new TextEncoder().encode(backupFileText());
  let codec = "raw";
  if (typeof CompressionStream === "function" && typeof DecompressionStream === "function") {
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("gzip"));
    bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    codec = "gz";
  }
  const encoded = btoa(Array.from(bytes, b => String.fromCharCode(b)).join(""))
    .replaceAll("+","-").replaceAll("/","_").replace(/=+$/, "");
  const url = new URL(location.href);
  url.search = "";
  url.hash = "restore/1/" + codec + "/" + encoded;
  return url.href;
}

async function decodeBackupLink(input) {
  const fragment = input.trim().split("#").at(-1);
  const match = /^restore\/1\/(gz|raw)\/([\w-]+)$/.exec(fragment);
  if (!match || match[2].length > maxBackupBytes * 2) throw Error("Enter a complete Wonder Patch backup link.");
  const binary = atob(match[2].replaceAll("-", "+").replaceAll("_", "/"));
  let blob = new Blob([Uint8Array.from(binary, c => c.charCodeAt(0))]);
  if (match[1] === "gz") {
    if (typeof DecompressionStream !== "function") throw Error("This browser needs the JSON backup file or a newer browser to open compressed links.");
    const reader = blob.stream().pipeThrough(new DecompressionStream("gzip")).getReader();
    const chunks = [];
    let size = 0;
    while (true) {
      const {value, done} = await reader.read();
      if (done) break;
      size += value.length;
      if (size > maxBackupBytes) { await reader.cancel(); throw Error("This backup is too large."); }
      chunks.push(value);
    }
    blob = new Blob(chunks);
  }
  if (blob.size > maxBackupBytes) throw Error("This backup is too large.");
  return validateBackup(JSON.parse(await blob.text()));
}

let previewData = null;
let previewRequest = 0;
function clearBackupPreview() {
  previewRequest++;
  previewData = null;
  byId("backup-preview").hidden = true;
}
async function previewBackup(read) {
  clearBackupPreview();
  const request = previewRequest;
  byId("restore-status").textContent = "";
  try {
    const data = validateBackup(await read());
    if (request !== previewRequest || byId("backup-screen").hidden) return;
    previewData = data;
    byId("backup-summary").textContent = "Backup: " + summary(data);
    byId("local-summary").textContent = "This browser: " + summary(currentSnapshot());
    byId("backup-preview").hidden = false;
    byId("backup-preview-heading").focus();
  } catch (error) {
    if (request === previewRequest) byId("restore-status").textContent = "Couldn’t open this backup. " + error.message;
  }
}

function openBackupPage(fragment, restored) {
  clearBackupPreview();
  byId("backup-link-panel").hidden = true;
  byId("backup-input").value = byId("backup-file").value = "";
  byId("export-status").textContent = byId("restore-status").textContent = "";
  if (restored) byId("restore-status").textContent = "Save restored. Your games and rewards are ready.";
  try {
    byId("previous-backup").hidden = !localStorage.getItem(recoveryKey);
  } catch { byId("previous-backup").hidden = true; }
  if (fragment) previewBackup(() => decodeBackupLink(fragment));
}

function commitBackup(data) {
  validateBackup(data);
  const incoming = [data.player, data.garden, data.gems].map(value => JSON.stringify(value));
  if (recoveryError || localStorage.getItem(pendingKey)) throw Error("Browser storage is unavailable or recovery is pending.");
  // Save the old bytes before touching any active key. A reload during replacement rolls back.
  const slots = rawSave();
  localStorage.setItem(recoveryKey, JSON.stringify({slots, backup:savedSnapshot(slots)}));
  localStorage.setItem(pendingKey, "1");
  try {
    incoming.forEach((value,i) => localStorage.setItem(saveKeys[i],value));
    localStorage.removeItem(pendingKey);
  } catch (error) {
    recoverPreviousSave();
    throw error;
  }
}

document.getElementById("make-save-link").onclick = async () => {
  try {
    const link = await makeBackupUrl();
    byId("backup-output").value = link;
    byId("backup-length").textContent = link.length.toLocaleString() + " characters. For long links, use the backup file.";
    byId("backup-link-panel").hidden = false;
    byId("backup-output").select();
  } catch { byId("export-status").textContent = "Couldn’t create a link. Try downloading a backup file."; }
};
document.getElementById("copy-backup").onclick = async () => {
  const field = byId("backup-output");
  try {
    await navigator.clipboard.writeText(field.value);
    byId("export-status").textContent = "Backup link copied.";
  } catch {
    field.focus(); field.select();
    byId("export-status").textContent = "The link is selected. Use your browser’s Copy command.";
  }
};
document.getElementById("download-save").onclick = () => {
  try {
    const url = URL.createObjectURL(new Blob([backupFileText()], {type:"application/json"}));
    const a = document.createElement("a");
    a.href = url;
    a.download = "wonder-patch-" + localDay() + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  } catch { byId("export-status").textContent = "Couldn’t create the backup file."; }
};
document.getElementById("preview-link").onclick = () => previewBackup(() => decodeBackupLink(byId("backup-input").value));
document.getElementById("backup-input").oninput = clearBackupPreview;
document.getElementById("backup-file").onchange = event => {
  const file = event.target.files[0];
  if (!file) return;
  previewBackup(async () => {
    if (file.size > maxBackupBytes) throw Error("This file is too large.");
    return JSON.parse(await file.text());
  });
};
document.getElementById("previous-backup").onclick = () => previewBackup(() => JSON.parse(localStorage.getItem(recoveryKey)).backup);
document.getElementById("cancel-backup").onclick = () => {
  location.replace("#backup");
  openBackupPage("");
};
document.getElementById("apply-backup").onclick = () => {
  if (!previewData) return;
  try {
    commitBackup(previewData);
  } catch {
    byId("restore-status").textContent = "Restore could not finish. Your pre-restore copy is retained if replacement began. Check available browser storage before trying again.";
    return;
  }
  history.replaceState(null, "", "#backup/restored");
  location.reload();
};
window.addEventListener("storage", event => {
  if (event.key === pendingKey && event.newValue === null) location.reload();
});
