"use strict";

const answersPerChest = 5;
const gemstoneKey = "wonder-patch.gemstones.v1";
const gemstones = ["Diamond", "Ruby", "Emerald", "Sapphire", "Amethyst", "Citrine"];
let gemCounts = readGemstones({});
let openingChest = false;
let pendingGem = null;
let prizeAnimation = null;

function readGemstones(fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(gemstoneKey));
    return Object.fromEntries(gemstones.map(name => {
      const count = saved?.[name];
      return [name, Number.isSafeInteger(count) && count >= 0 ? count : 0];
    }));
  } catch {
    return fallback;
  }
}

function lifetimeAnswerCount() {
  return Object.values(progress.achievements.lifetime).reduce((sum, n) => sum + n, 0);
}

function availableChests() {
  const earned = Math.floor(lifetimeAnswerCount() / answersPerChest);
  const opened = Object.values(gemCounts).reduce((sum, n) => sum + n, 0);
  return Math.max(0, earned - opened);
}

function renderTreasure(found) {
  const available = availableChests();
  const remaining = answersPerChest - lifetimeAnswerCount() % answersPerChest;
  byId("chest-count").textContent = available === 1 ? "1 chest to open" : available + " chests to open";
  byId("chest-progress").textContent = remaining + " more correct " + (remaining === 1 ? "answer" : "answers") + " until your next chest.";
  byId("open-chest").disabled = openingChest || available === 0;
  byId("gem-reveal").textContent = found ? "You found " + (/^[AE]/.test(found) ? "an " : "a ") + found + "!" : "";

  byId("gem-collection").replaceChildren(...gemstones.map(name => {
    const card = document.createElement("li");
    card.dataset.gem = name;
    const image = document.createElement("img");
    image.src = "./assets/treasure/" + name.toLowerCase() + ".webp";
    image.alt = "";
    image.width = image.height = 96;
    const title = document.createElement("h3");
    title.textContent = name;
    const count = document.createElement("p");
    count.textContent = ((gemCounts[name] || 0) - Number(name === pendingGem)) + " found";
    card.append(image, title, count);
    return card;
  }));
}

// Each stored gem accounts for exactly one opened chest, including repeat finds.
function takeGemstone() {
  const stored = readGemstones(gemCounts);
  for (const name of gemstones) {
    gemCounts[name] = Math.max(gemCounts[name] || 0, stored[name] || 0);
  }
  if (availableChests() === 0) {
    renderTreasure();
    return;
  }
  const name = gemstones[randomInt(0, gemstones.length - 1)];
  gemCounts[name]++;
  try {
    localStorage.setItem(gemstoneKey, JSON.stringify(gemCounts));
  } catch {
    showStorageUnavailable();
  }
  playFeedbackSound("treasure");
  updateBalances();
  return name;
}

async function celebrateGem(name) {
  const spotlight = byId("gem-spotlight");
  const prize = byId("gem-prize");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  pendingGem = name;
  renderTreasure(name);
  prize.src = "./assets/treasure/" + name.toLowerCase() + ".webp";
  byId("gem-prize-name").textContent = "You found " + (/^[AE]/.test(name) ? "an " : "a ") + name + "!";
  spotlight.classList.remove("depositing");
  spotlight.hidden = false;
  try {
    const reveal = reduced ? [{opacity:1}, {opacity:1}] : [
      {transform:"scale(.35) rotate(-14deg)", opacity:0},
      {transform:"scale(1.12) rotate(4deg)", opacity:1, offset:.27},
      {transform:"scale(1)", offset:.45},
      {transform:"scale(1)"}
    ];
    prizeAnimation = prize.animate(reveal, {duration:1450, easing:"ease-out"});
    await prizeAnimation.finished;
    const target = byId("gem-collection").querySelector('[data-gem="' + name + '"] img');
    target.scrollIntoView({block:"nearest", behavior:"instant"});
    spotlight.classList.add("depositing");
    if (!reduced) {
      const from = prize.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      const dx = to.left + to.width / 2 - from.left - from.width / 2;
      const dy = to.top + to.height / 2 - from.top - from.height / 2;
      prizeAnimation = prize.animate([
        {transform:"none"},
        {transform:`translate(${dx}px,${dy}px) scale(${to.width/from.width})`}
      ], {duration:680, easing:"cubic-bezier(.45,0,.35,1)", fill:"forwards"});
      await prizeAnimation.finished;
    }
    pendingGem = null;
    renderTreasure(name);
    const card = byId("gem-collection").querySelector('[data-gem="' + name + '"]');
    card.classList.add("gem-arrived");
  } catch (error) {
    if (error.name !== "AbortError") throw error;
  } finally {
    spotlight.hidden = true;
    prizeAnimation?.cancel();
    prizeAnimation = null;
    pendingGem = null;
  }
}

window.addEventListener("hashchange", () => prizeAnimation?.cancel());

document.getElementById("open-chest").addEventListener("click", async () => {
  if (openingChest) return;
  openingChest = true;
  try {
    const name = navigator.locks ? await navigator.locks.request(gemstoneKey, takeGemstone) : takeGemstone();
    if (name && !byId("treasure-screen").hidden) await celebrateGem(name);
  } finally {
    openingChest = false;
    byId("open-chest").disabled = availableChests() === 0;
  }
});

window.addEventListener("storage", event => {
  if (event.key !== gemstoneKey && event.key !== null) return;
  gemCounts = readGemstones(gemCounts);
  updateBalances();
  if (!byId("treasure-screen").hidden) renderTreasure();
});
