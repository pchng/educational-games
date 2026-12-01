"use strict";

const seasonOne = [
  ["pip", "Pip the Fox Scout", 10, "A smiling orange fox in a scout hat and green neckerchief.",
    "Pip walks the woodland paths each morning, looking for tiny tracks in the mud. When a friend loses the way home, Pip ties a green ribbon to a branch to show which way to go."],
  ["clover", "Clover the Gardener", 12, "A rabbit gardener in overalls holding a carrot.",
    "Clover grows twisty carrots and peas that curl around the garden gate. Every Friday, she pulls up her funniest-looking carrot and invites a neighbor to share it for lunch."],
  ["moss", "Moss the Librarian", 15, "A turtle in round glasses holding a book.",
    "Moss runs a little library inside a hollow log. He always has time to find the perfect book, even if he has to carry the reader home on his shell to finish the last chapter."],
  ["poppy", "Poppy the Baker", 18, "A mouse in a baker’s hat and apron.",
    "Poppy gets up before the birds to bake buns shaped like little moons. When the kitchen smells of cinnamon, she opens her tiny window and passes the first warm bun to the morning mail carrier."],
  ["bramble", "Bramble the Mail Carrier", 20, "A hedgehog carrying a leather mailbag.",
    "Bramble knows the address of every burrow in the woods. Rain makes the ink on letters run, so on wet mornings he tucks each envelope under a leaf before he sets off."],
  ["finn", "Captain Finn", 24, "An otter in a striped sailor shirt holding a paper boat.",
    "Finn sails paper boats down the creek and draws maps of the islands they pass. His favorite island is just big enough for a picnic blanket and two friends with soggy paws."],
  ["juniper", "Juniper the Fiddler", 28, "A frog playing a little wooden violin.",
    "Juniper plays the fiddle on a broad lily pad. Crickets chirp along, and when a raindrop lands on the pond, he tries to fit its little plip into his tune."],
  ["maple", "Maple the Painter", 32, "A red panda in a paint-splashed apron.",
    "Maple paints portraits for friends who sit beside her easel. She always asks them to bring something they love, which is how she ended up painting a beetle hugging an enormous strawberry."],
  ["hazel", "Pilot Hazel", 36, "A squirrel pilot wearing aviator goggles.",
    "Hazel flies a little plane above the treetops, watching for the first red leaves of autumn. When she lands, she draws what she saw on a postcard for friends who like to keep their paws on the ground."],
  ["luna", "Luna the Stargazer", 40, "An owl in a starry hat beside a telescope.",
    "Luna rolls her telescope out as soon as the sky turns dark. She helps sleepy friends spot the moon’s craters, then lets each visitor invent a name for a group of stars."],
  ["coral", "Coral the Mermaid", 45, "An axolotl mermaid wearing pearls.",
    "Coral tends an underwater nursery where baby seahorses practice holding on with their tails. She plants soft ribbons of seaweed so even the smallest swimmer has a place to rest."],
  ["sunny", "Sunny the Dancer", 50, "A smiling sunflower dancer with leafy shoes.",
    "Sunny teaches dancing wherever a patch of sunlight lands. Her favorite step is the seed hop: curl up small, spring into the air, and stretch both arms out like leaves."],
  ["daisy", "Queen Daisy", 55, "A honeybee queen wearing a flower crown.",
    "Daisy leads her bees to blossoms full of nectar. Back at the hive she dances a little map, wiggling and turning until every bee knows where to find the sweetest flowers."],
  ["ember", "Ember the Dragon", 60, "A small dragon with golden wings.",
    "Ember is learning to breathe just enough warm air to toast a marshmallow. His friends bring sticks to the campfire, and Ember saves the first golden marshmallow for whoever helped gather the wood."],
  ["iris", "Princess Iris", 65, "A princess in a lilac dress carrying flowers.",
    "Iris keeps a tiny greenhouse behind the palace kitchen. She trades seeds with travelers and paints a picture of each new flower in a book that is getting too thick to close."],
  ["skye", "Skye the Cloud Cat", 70, "A winged snow leopard wearing a cloud cape.",
    "Skye glides between mountaintops with a cape as soft as mist. After a snowfall, she follows paw prints from the air to help little cubs find their way back to their den."],
  ["nova", "Nova the Moon Mage", 75, "A rabbit mage carrying a crescent-moon wand.",
    "Nova carries a wand shaped like a slice of moon. One gentle tap makes the path glow just long enough for late-night travelers to step around puddles without waking the frogs."],
  ["aurora", "Aurora the Unicorn", 80, "A unicorn with a colorful mane.",
    "Aurora visits the meadow after rain to look for rainbows in the puddles. She stands very still so the smallest animals can climb onto her back for a better view."],
  ["marina", "Princess Marina", 90, "An ocean princess in a turquoise gown.",
    "Marina listens for music in shells that wash up beside her palace. She gathers her favorites into a seaside orchestra, with tiny crabs tapping the beat on smooth stones."],
  ["sol", "Sol the Golden Griffin", 100, "A golden griffin with sunrise-colored feathers.",
    "Sol flies up the mountain each morning to catch the first light on his golden feathers. Down in the valley, his bright wings tell his friends that a brand-new day has begun."],
];

const seasonTwo = [
  ["ripple", "Captain Ripple", 100, "A pink axolotl with a little lily-pad boat.",
    "Ripple runs a ferry for beetles who need to cross the pond. She tests the wind with one feathery gill, then calls for her passengers to hop aboard the biggest lily pad."],
  ["thimble", "Thimble the Tailor", 120, "A calico cat with a patchwork quilt.",
    "Thimble keeps every scrap of cloth from her sewing basket. On rainy afternoons she stitches them together, until even the tiniest patch has a place in a quilt big enough for a picnic."],
  ["waffle", "Waffle the Breakfast Cook", 140, "A corgi cook holding a waffle.",
    "Waffle opens his kitchen just as the birds begin to sing. He counts the little squares in each waffle and tries to tuck one blueberry into every square before breakfast."],
  ["bao", "Bao the Kite Maker", 160, "A round steamed bun carrying a red paper kite.",
    "Bao folds kites at the windy end of the garden. When a kite starts to wobble, this little dumpling ties on one more scrap of ribbon and lets a friend take the string."],
  ["fern", "Fern the Pond Gardener", 180, "A green axolotl carrying a potted fern.",
    "Fern looks after the shady bank where the tadpoles nap. Each morning he checks for a new curled leaf and sets the smallest plants where the rain will reach them."],
  ["inkwell", "Inkwell the Letterer", 200, "A black kitten with a quill and notebook.",
    "Inkwell dips her feather pen into blackberry ink. She writes invitations with looping letters, then presses a tiny inky paw beside her name so everyone knows who sent them."],
  ["truffle", "Truffle the Woodland Guide", 220, "A curly brown poodle with a mushroom basket.",
    "Truffle can spot a mushroom cap peeking through a blanket of leaves. On forest walks he points out the different shapes and asks his friends which one looks most like an umbrella."],
  ["gyoza", "Gyoza the Drummer", 240, "A toasted crescent dumpling with a drum.",
    "Gyoza starts each parade with two soft taps and one big boom. Little feet soon follow the beat, and by the last corner even the shyest mice are marching along."],
  ["pebble", "Pebble the Fossil Finder", 260, "A lavender axolotl with a spiral fossil.",
    "Pebble brushes soft sand from stones at the creek bend. His favorite find is a curly shell pressed into rock, a tiny clue about the sea that was here long ago."],
  ["miso", "Miso the Potter", 280, "An orange tabby holding a turquoise cup.",
    "Miso shapes lumps of clay into cups just right for small paws. She likes to leave one little thumbprint near the handle so each friend knows their cup was made by hand."],
  ["patch", "Patch the Puppeteer", 300, "A spotted dalmatian with a hand puppet.",
    "Patch hangs a curtain between two trees and puts on a puppet show. The best part comes at the end, when the audience gets to choose what the puppet says next."],
  ["wonton", "Wonton the Mapmaker", 320, "A golden folded wonton holding a map.",
    "Wonton draws maps for friends who like to wander. A curly line means a stream, a dotted line means stepping stones, and a tiny bench marks the best place to stop for lunch."],
  ["rill", "Rill the Lantern Keeper", 340, "A golden axolotl carrying a lantern.",
    "Rill climbs the lighthouse steps as the sun goes down. On foggy evenings he polishes the glass twice, then watches from the window until the last little boat reaches the dock."],
  ["velvet", "Velvet the Ballerina", 360, "A fluffy gray cat in a plum tutu.",
    "Velvet practices balancing on one paw while her tail curls behind her. She teaches new dancers to start with a slow stretch and finish with the biggest bow they can manage."],
  ["tango", "Tango the Accordionist", 380, "A beagle playing an accordion.",
    "Tango squeezes his accordion gently to wake up the first note. When the whole market starts clapping, his long ears bounce in time and he plays the chorus all over again."],
  ["momo", "Momo the Mountain Climber", 400, "A round dumpling with a red scarf and walking stick.",
    "Momo takes small steady steps up the mountain path. At every bend she looks back for her hiking buddies, because the view at the top is better when everyone sees it together."],
  ["lotus", "Princess Lotus", 425, "A pearly axolotl wearing a lotus crown.",
    "Lotus holds court at the edge of the pond, where even a water snail gets a turn to speak. Today the frogs have asked for a concert stage, and she knows just the lily pad to use."],
  ["comet", "Comet the Space Cat", 450, "A Siamese astronaut holding a space helmet.",
    "Comet packs a notebook for every pretend mission to the moon. Back at base, he sketches the craters he imagined and lets the youngest explorer name the biggest one."],
  ["summit", "Summit the Rescue Pup", 475, "A Saint Bernard carrying a red rescue bag.",
    "Summit follows snowy trails with a warm blanket in his pack. When a hiker is tired, he settles down beside them and shares the quiet until they are ready to head home."],
  ["jiao", "Jiao the Lantern Keeper", 500, "A jade-green dumpling with a golden paper lantern.",
    "Jiao hangs the first lantern at the garden festival and leaves the last hook low enough for the smallest guest. When every lantern is glowing, she leads everyone along the golden path."],
];

const figures = [seasonOne, seasonTwo].flatMap((entries, index) =>
  entries.map(([id, name, cost, description, bio]) => ({id, name, cost, description, bio, season: index + 1})));

let collectionOnly = false;

function renderShop() {
  byId("shop-balance").textContent = progress.coins + (progress.coins === 1 ? " coin" : " coins") + " to spend";
  byId("shop-all").setAttribute("aria-pressed", String(!collectionOnly));
  byId("shop-owned").setAttribute("aria-pressed", String(collectionOnly));
  byId("shop-owned").textContent = "My collection (" + progress.owned.length + "/" + figures.length + ")";
  byId("shop-empty").hidden = !collectionOnly || progress.owned.length > 0;
  renderGarden();
  const cards = {1: [], 2: []};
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
    const name = document.createElement("h3");
    name.textContent = figure.name;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "button button-primary";
    button.textContent = owned ? "Meet friend" : "Buy · " + figure.cost + " coins";
    button.setAttribute("aria-label", owned ? "Meet " + figure.name : "Buy " + figure.name + " for " + figure.cost + " coins");
    button.disabled = !owned && progress.coins < figure.cost;
    button.dataset.friend = figure.id;
    if (owned) {
      card.classList.add("owned-figure");
      card.addEventListener("click", () => meetFriend(figure));
    }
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
      meetFriend(figure);
    });
    card.append(image, name, button);
    cards[figure.season].push(card);
  }
  for (const [season, items] of Object.entries(cards)) {
    const grid = byId("season-" + season + "-grid");
    grid.replaceChildren(...items);
    grid.parentElement.hidden = collectionOnly && !items.length;
  }
}

for (const id of ["shop-all", "shop-owned"]) {
  document.getElementById(id).addEventListener("click", () => {
    collectionOnly = id === "shop-owned";
    byId("shop-message").textContent = "";
    renderShop();
  });
}
