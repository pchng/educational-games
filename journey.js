"use strict";

const trailWorlds = [
  { name: "Moonbeam Forest", sky: "#c6ece5", land: "#8ac185", far: "#71aa93", edge: "#32785e", decor: ["🌳","🌲","🍄","✨","🦋"], prize: "Moonflower Medal", emblem: "🌸" },
  { name: "Cloudtop Kingdom", sky: "#c9ddff", land: "#f1e5ff", far: "#c7b9ec", edge: "#786aa8", decor: ["☁️","🏰","🌈","☁️","🎈"], prize: "Cloud Crown", emblem: "👑" },
  { name: "Rainbow City", sky: "#ffe1ae", land: "#b6d6b0", far: "#dba897", edge: "#977663", decor: ["🏘️","🏙️","🌳","🏫","🚲"], prize: "Golden City Key", emblem: "🔑" },
];

function makeJourney(previousWorld) {
  const kinds = shuffle(["medium", "medium", "subtract", "medium", "medium", "subtract"]);
  const additions = makeRound("medium").problems;
  const problems = kinds.map(kind => {
    if (kind !== "subtract") return additions.pop();
    const a = randomInt(2, 19);
    return [a, randomInt(0, Math.min(a - 1, 9))];
  });
  const world = shuffle([0, 1, 2].filter(i => i !== previousWorld))[0];
  return { world, kinds, problems, seed: randomInt(1, 999999), index: 0, solved: false };
}

function upgradeJourneyAdditions(round) {
  let changed = false;
  for (let i = round.index; i < round.kinds.length; i++) {
    if (round.kinds[i] !== "easy") continue;
    round.kinds[i] = "medium";
    round.problems[i] = makeRound("medium").problems[0];
    if (i === round.index) {
      delete round.draft;
      delete round.notes;
    }
    changed = true;
  }
  return changed;
}

function validJourney(round) {
  return isValidRound(round, { min: 0, max: 99 }, 6) &&
    Number.isInteger(round.world) && !!trailWorlds[round.world] && Number.isSafeInteger(round.seed) &&
    Array.isArray(round.kinds) && round.kinds.length === 6 &&
    round.problems.every(([a,b], i) => {
      const kind = round.kinds[i];
      if (kind === "subtract") return a >= 2 && a <= 19 && b < a && b < 10;
      return ["easy", "medium"].includes(kind) && [a,b].every(n => n >= levels[kind].min && n <= levels[kind].max);
    });
}

// Each route visits the outer edges and the center. Empty cells hold landmarks beside the trail.
const trailRoutes = [
  [[0,6],[0,4],[2,4],[2,6],[6,6],[6,4],[4,4],[4,2],[6,2],[6,0],[2,0],[2,2],[0,2],[0,0]],
  [[0,0],[4,0],[4,2],[6,2],[6,6],[2,6],[2,4],[0,4],[0,2],[2,2],[2,3],[4,3],[4,5],[5,5]],
];
const trailLandmarks = [
  [["🍄","Fairy caps"],["🦉","Owl hollow"],["🦄","Unicorn glen"],["🪷","Lily pond"],["🦋","Wing woods"],["🔮","Magic grove"]],
  [["🏰","Sky castle"],["🎈","Balloon port"],["🌈","Rainbow arch"],["🐉","Dragon nest"],["🌙","Moon cove"],["🪁","Kite hill"]],
  [["🎡","Fun fair"],["🚂","Train depot"],["🍦","Scoop shop"],["🛝","Play park"],["🐠","Aquarium"],["🚀","Space lab"]],
];

function roundedTrail(points) {
  let path = "M" + points[0].join(" ");
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i + 1];
    path += ` L${x + (ax-x)*.28} ${y + (ay-y)*.28} Q${x} ${y} ${x + (bx-x)*.28} ${y + (by-y)*.28}`;
  }
  return path + " L" + points.at(-1).join(" ");
}

// The board uses one coordinate system so the path, spaces and pawn stay aligned at any width.
function drawJourney(round) {
  const board = byId("trail-board");
  const world = trailWorlds[round.world];
  let seed = round.seed;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function node(tag, attributes, label) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key,value] of Object.entries(attributes)) el.setAttribute(key,value);
    if (label !== undefined) el.textContent = label;
    board.append(el);
    return el;
  }
  board.replaceChildren();
  const route = trailRoutes[Math.floor(random() * trailRoutes.length)];
  const turns = Math.floor(random() * 4);
  const mirror = random() < .5;
  function position(col, row) {
    if (mirror) col = 6 - col;
    for (let i = 0; i < turns; i++) [col, row] = [6-row, col];
    return [52 + col*82, 52 + row*82];
  }
  const cells = [route[0]];
  for (const [endX, endY] of route.slice(1)) {
    let [x, y] = cells.at(-1);
    while (x !== endX || y !== endY) {
      x += Math.sign(endX-x);
      y += Math.sign(endY-y);
      cells.push([x,y]);
    }
  }
  const points = cells.map(([x,y]) => position(x,y));
  const stops = Array.from({length:7}, (_,i) => Math.round(i*(cells.length-1)/6));
  const open = [];
  for (let y=0; y<7; y++) {
    for (let x=0; x<7; x++) {
      if (!cells.some(([cx,cy]) => cx===x && cy===y)) open.push([x,y]);
    }
  }
  node("rect", { width:596, height:596, fill:world.land });
  const landmarks = [...trailLandmarks[round.world]];
  for (const stop of stops.slice(1)) {
    const [cx,cy] = cells[stop];
    const distance = ([x,y]) => Math.abs(cx-x) + Math.abs(cy-y);
    open.sort((a,b) => distance(a)-distance(b));
    const [x,y] = position(...open.shift());
    const [icon,name] = landmarks.splice(Math.floor(random()*landmarks.length),1)[0];
    node("ellipse", {cx:x, cy:y, rx:39, ry:32, fill:world.sky, stroke:world.far, "stroke-width":2});
    node("text", {x, y:y+7, "font-size":34, "text-anchor":"middle"}, icon);
    node("text", {x, y:y+25, "font-size":13, "font-weight":800, fill:"#253c37", "text-anchor":"middle"}, name);
  }
  for (const cell of open) {
    const [x,y] = position(...cell);
    node("ellipse", {cx:x, cy:y+7, rx:22, ry:8, fill:world.far, opacity:.65});
    node("text", {x,y:y+8,"text-anchor":"middle","font-size":23+random()*12}, world.decor[Math.floor(random()*world.decor.length)]);
  }

  const step = round.index + Number(round.solved);
  const segments = [];
  for (let i=1; i<stops.length; i++) {
    const d = roundedTrail(points.slice(stops[i-1],stops[i]+1));
    segments.push(d);
    for (const [stroke,width] of [[world.edge,23],["#fff0cd",17]]) {
      node("path", {d, fill:"none", stroke, "stroke-width":width, "stroke-linecap":"round"});
    }
    node("path", {d, fill:"none", stroke:i<=step ? "#459365" : "#c69b6a", "stroke-width":3, "stroke-dasharray":"3 9", "stroke-linecap":"round"});
  }
  stops.forEach((stop,i) => {
    const [x,y] = points[stop];
    node("circle", {cx:x, cy:y, r:19, fill:i<=step ? "#327451" : "#fffaf0", stroke:world.edge, "stroke-width":3});
    node("text", {x, y:y+7, "text-anchor":"middle", "font-size":20, "font-weight":800, fill:i<=step ? "white" : "#314734"}, i===6 ? "★" : String(i));
  });
  const [x,y] = points[stops[step]];
  const pawn = node("text", {x:0, y:-15, transform:`translate(${x} ${y})`, "text-anchor":"middle", "font-size":37}, "🦊");
  if (step && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const motion = document.createElementNS(board.namespaceURI, "animateMotion");
    motion.setAttribute("path", segments[step-1]);
    motion.setAttribute("dur", "850ms");
    motion.setAttribute("begin", "indefinite");
    motion.setAttribute("fill", "freeze");
    pawn.removeAttribute("transform");
    pawn.append(motion);
    motion.beginElement();
  }
  byId("trail-name").textContent = world.name;
  byId("trail-progress").textContent = "Space " + step + " of 6";
}
