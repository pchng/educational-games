"use strict";

// Keep the display arrangement independent of the existing games, currency and inventory save.
const gardenKey = "wonder-patch.garden.v1";
const gardenSize = 24;
let placements = loadGarden();
let gardenFriend = "";
let featuredFriend = null;

function loadGarden() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(gardenKey));
  } catch {
    // An empty garden also works when browser storage is unavailable.
  }
  const layout = {};
  const occupied = new Set();
  for (const {id} of figures) {
    const spot = saved?.[id];
    if (Number.isInteger(spot) && spot >= 0 && spot < gardenSize && !occupied.has(spot)) {
      layout[id] = spot;
      occupied.add(spot);
    }
  }
  return layout;
}

function saveGarden() {
  try {
    localStorage.setItem(gardenKey, JSON.stringify(placements));
  } catch {
    showStorageUnavailable();
  }
}

function meetFriend(figure) {
  if (!progress.owned.includes(figure.id)) return;
  featuredFriend = figure;
  const portrait = byId("friend-portrait");
  portrait.src = "./assets/collectibles/" + figure.id + ".webp";
  portrait.alt = figure.description;
  byId("friend-name").textContent = figure.name;
  byId("friend-bio").textContent = figure.bio;
  byId("friend-dialog").showModal();
}

function selectGardenFriend(id) {
  gardenFriend = id;
  byId("garden-picker").value = id;
  byId("garden-remove").hidden = !Object.hasOwn(placements, id);
  for (const patch of byId("garden-lawn").children) {
    patch.classList.toggle("picked", Boolean(id) && patch.dataset.friend === id);
  }
}

function renderGarden() {
  const garden = byId("figure-garden");
  garden.hidden = !collectionOnly;
  if (garden.hidden) return;
  const owned = figures.filter(f => progress.owned.includes(f.id));
  const picker = byId("garden-picker");
  picker.replaceChildren(new Option("Choose a friend", ""), ...owned.map(f => new Option(f.name, f.id)));
  picker.disabled = !owned.length;
  const patches = [];
  for (let spot = 0; spot < gardenSize; spot++) {
    const figure = owned.find(f => placements[f.id] === spot);
    const patch = document.createElement("button");
    patch.type = "button";
    patch.className = "garden-patch";
    patch.dataset.spot = spot;
    patch.disabled = !owned.length;
    patch.setAttribute("aria-label", "Patch " + (spot + 1) + ", " + (figure?.name ?? "empty"));
    if (figure) {
      patch.dataset.friend = figure.id;
      const image = document.createElement("img");
      image.src = "./assets/collectibles/" + figure.id + ".webp";
      image.alt = "";
      image.draggable = false;
      patch.append(image);
    }
    patches.push(patch);
  }
  byId("garden-lawn").replaceChildren(...patches);
  selectGardenFriend(progress.owned.includes(gardenFriend) ? gardenFriend : "");
}

function placeFriend(id, spot) {
  if (!progress.owned.includes(id) || !Number.isInteger(spot) || spot < 0 || spot >= gardenSize) return;
  const other = Object.keys(placements).find(key => placements[key] === spot && key !== id);
  if (other && !Object.hasOwn(placements, id)) {
    byId("garden-status").textContent = "A friend is here already. Choose an empty patch.";
    return;
  }
  if (other) placements[other] = placements[id];
  placements[id] = spot;
  saveGarden();
  gardenFriend = "";
  renderGarden();
  byId("garden-lawn").children[spot].focus({preventScroll:true});
  byId("garden-status").textContent = figures.find(f => f.id === id).name + " is in patch " + (spot + 1) + ".";
}

const dialog = document.getElementById("friend-dialog");
dialog.addEventListener("close", () => {
  if (collectionOnly && document.activeElement === byId("garden-heading")) return;
  if (!byId("collectibles-screen").hidden && document.activeElement === document.body) {
    document.querySelector('#figure-grid [data-friend="' + featuredFriend.id + '"]')?.focus({preventScroll:true});
  }
});
document.getElementById("friend-place").addEventListener("click", () => {
  dialog.close();
  collectionOnly = true;
  gardenFriend = featuredFriend.id;
  renderShop();
  byId("garden-status").textContent = "Tap a patch for " + featuredFriend.name + ".";
  byId("garden-heading").focus();
});
document.getElementById("garden-picker").addEventListener("change", event => {
  selectGardenFriend(event.target.value);
  byId("garden-status").textContent = gardenFriend ? "Tap a patch to place your friend." : "";
});
document.getElementById("garden-remove").addEventListener("click", () => {
  delete placements[gardenFriend];
  saveGarden();
  gardenFriend = "";
  renderGarden();
  byId("garden-picker").focus();
  byId("garden-status").textContent = "Your friend is back on the shelf.";
});

const lawn = document.getElementById("garden-lawn");
lawn.addEventListener("click", event => {
  const patch = event.target.closest(".garden-patch");
  if (!patch) return;
  if (gardenFriend) placeFriend(gardenFriend, Number(patch.dataset.spot));
  else if (patch.dataset.friend) {
    selectGardenFriend(patch.dataset.friend);
    byId("garden-status").textContent = "Tap another patch to move your friend.";
  } else {
    byId("garden-status").textContent = "Choose a friend first.";
  }
});

let drag = null;
lawn.addEventListener("pointerdown", event => {
  const patch = event.target.closest("[data-friend]");
  if (!patch || !event.isPrimary || event.button !== 0) return;
  drag = {patch, x:event.clientX, y:event.clientY, moved:false, pointer:event.pointerId};
  patch.setPointerCapture(event.pointerId);
});
lawn.addEventListener("pointermove", event => {
  if (drag?.pointer !== event.pointerId) return;
  const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 6) return;
  drag.moved = true;
  drag.patch.classList.add("dragging");
  drag.patch.firstChild.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
});
function endDrag(event) {
  if (drag?.pointer !== event.pointerId) return;
  const {patch, moved} = drag;
  drag = null;
  patch.classList.remove("dragging");
  patch.firstChild.style.transform = "";
  if (!moved || event.type !== "pointerup") return;
  const target = document.elementFromPoint(event.clientX, event.clientY)?.closest(".garden-patch");
  if (target) placeFriend(patch.dataset.friend, Number(target.dataset.spot));
}
lawn.addEventListener("pointerup", endDrag);
lawn.addEventListener("pointercancel", endDrag);
window.addEventListener("storage", event => {
  if (event.key === gardenKey || event.key === null) {
    placements = loadGarden();
    if (!byId("collectibles-screen").hidden) renderGarden();
  }
});
