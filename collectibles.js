"use strict";

const figures = [
  ["pip", "Pip the Fox Scout", 10, "A smiling orange fox in a scout hat and green neckerchief."],
  ["clover", "Clover the Gardener", 12, "A rabbit gardener in overalls holding a carrot."],
  ["moss", "Moss the Librarian", 15, "A turtle in round glasses holding a book."],
  ["poppy", "Poppy the Baker", 18, "A mouse in a baker’s hat and apron."],
  ["bramble", "Bramble the Mail Carrier", 20, "A hedgehog carrying a leather mailbag."],
  ["finn", "Captain Finn", 24, "An otter in a striped sailor shirt holding a paper boat."],
  ["juniper", "Juniper the Fiddler", 28, "A frog playing a little wooden violin."],
  ["maple", "Maple the Painter", 32, "A red panda in a paint-splashed apron."],
  ["hazel", "Pilot Hazel", 36, "A squirrel pilot wearing aviator goggles."],
  ["luna", "Luna the Stargazer", 40, "An owl in a starry hat beside a telescope."],
  ["coral", "Coral the Mermaid", 45, "An axolotl mermaid wearing pearls."],
  ["sunny", "Sunny the Dancer", 50, "A smiling sunflower dancer with leafy shoes."],
  ["daisy", "Queen Daisy", 55, "A honeybee queen wearing a flower crown."],
  ["ember", "Ember the Dragon", 60, "A small dragon with golden wings."],
  ["iris", "Princess Iris", 65, "A princess in a lilac dress carrying flowers."],
  ["skye", "Skye the Cloud Cat", 70, "A winged snow leopard wearing a cloud cape."],
  ["nova", "Nova the Moon Mage", 75, "A rabbit mage carrying a crescent-moon wand."],
  ["aurora", "Aurora the Unicorn", 80, "A unicorn with a colorful mane."],
  ["marina", "Princess Marina", 90, "An ocean princess in a turquoise gown."],
  ["sol", "Sol the Golden Griffin", 100, "A golden griffin with sunrise-colored feathers."],
].map(([id, name, cost, description]) => ({id, name, cost, description}));

let collectionOnly = false;

function renderShop() {
  byId("shop-balance").textContent = progress.coins + (progress.coins === 1 ? " coin" : " coins") + " to spend";
  byId("shop-all").setAttribute("aria-pressed", String(!collectionOnly));
  byId("shop-owned").setAttribute("aria-pressed", String(collectionOnly));
  byId("shop-owned").textContent = "My collection (" + progress.owned.length + "/" + figures.length + ")";
  byId("shop-empty").hidden = !collectionOnly || progress.owned.length > 0;
  const cards = [];
  for (const figure of figures) {
    const owned = progress.owned.includes(figure.id);
    if (collectionOnly && !owned) continue;
    const card = document.createElement("li");
    card.className = "figure-card";
    const image = document.createElement("img");
    image.src = "./assets/collectibles/" + figure.id + ".webp";
    image.alt = figure.description;
    image.loading = "lazy";
    image.width = image.height = 320;
    const name = document.createElement("h2");
    name.textContent = figure.name;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "button button-primary";
    button.textContent = owned ? "Collected" : "Buy · " + figure.cost + " coins";
    button.setAttribute("aria-label", owned ? figure.name + ", collected" : "Buy " + figure.name + " for " + figure.cost + " coins");
    button.disabled = owned || progress.coins < figure.cost;
    button.addEventListener("click", () => {
      if (progress.owned.includes(figure.id) || progress.coins < figure.cost) return;
      progress.coins -= figure.cost;
      progress.owned.push(figure.id);
      saveProgress();
      updateBalances();
      playFeedbackSound("treasure");
      renderShop();
      const message = byId("shop-message");
      message.textContent = figure.name + " joined your collection!";
      message.tabIndex = -1;
      message.focus({preventScroll:true});
    });
    card.append(image, name, button);
    cards.push(card);
  }
  byId("figure-grid").replaceChildren(...cards);
}

for (const id of ["shop-all", "shop-owned"]) {
  document.getElementById(id).addEventListener("click", () => {
    collectionOnly = id === "shop-owned";
    byId("shop-message").textContent = "";
    renderShop();
  });
}
