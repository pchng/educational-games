"use strict";

const trailWorlds = [
  { name: "Moonbeam Forest", sky: "#c6ece5", land: "#8ac185", far: "#71aa93", edge: "#32785e", decor: ["🌳","🌲","🍄","✨","🦋"], prize: "Moonflower Medal", emblem: "🌸" },
  { name: "Cloudtop Kingdom", sky: "#c9ddff", land: "#f1e5ff", far: "#c7b9ec", edge: "#786aa8", decor: ["☁️","🏰","🌈","☁️","🎈"], prize: "Cloud Crown", emblem: "👑" },
  { name: "Rainbow City", sky: "#ffe1ae", land: "#b6d6b0", far: "#dba897", edge: "#977663", decor: ["🏘️","🏙️","🌳","🏫","🚲"], prize: "Golden City Key", emblem: "🔑" },
];

function makeJourney(previousWorld) {
  const kinds = shuffle(["easy", "medium", "subtract", "easy", "medium", "subtract"]);
  const pools = { easy: makeRound("easy").problems, medium: makeRound("medium").problems };
  const problems = kinds.map(kind => {
    if (kind !== "subtract") return pools[kind].pop();
    const a = randomInt(2, 19);
    return [a, randomInt(0, Math.min(a - 1, 9))];
  });
  const world = shuffle([0, 1, 2].filter(i => i !== previousWorld))[0];
  return { world, kinds, problems, seed: randomInt(1, 999999), index: 0, solved: false };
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
  node("rect", { width: 720, height: 194, fill: world.sky });
  node("circle", { cx: 75 + random()*560, cy: 24, r: 18, fill: "#fff4c9" });
  node("path", { d: "M0 74 Q74 10 160 58 T335 55 T525 55 T720 48 V194 H0Z", fill: world.far });
  node("path", { d: "M0 89 Q112 44 221 78 T480 74 T720 71 V194 H0Z", fill: world.land });
  const points = Array.from({length:7}, (_,i) => [42 + i*106, (i%2 ? 91 : 135) + Math.round(random()*15)]);
  for (let i=0; i<17; i++) {
    const x = i * 43 + random()*20;
    const y = i%3 ? 49 + random()*22 : 184;
    node("text", { x, y, "font-size": 20 + random()*14, "text-anchor":"middle" }, world.decor[Math.floor(random()*world.decor.length)]);
  }
  let path = "M" + points[0].join(" ");
  for (let i=1; i<points.length; i++) {
    const [x,y] = points[i], [prevX,prevY] = points[i-1];
    path += ' C' + (prevX+53) + ' ' + prevY + ' ' + (x-53) + ' ' + y + ' ' + x + ' ' + y;
  }
  for (const [stroke,width] of [[world.edge,19],["#ffedc2",14]]) {
    node("path", { d:path, fill:"none", stroke, "stroke-width":width });
  }
  const step = round.index + Number(round.solved);
  points.forEach(([x,y],i) => {
    node("circle", { cx:x, cy:y, r:16, fill:i<=step ? "#327451" : "#fffaf0", stroke:world.edge, "stroke-width":2 });
    node("text", { x, y:y+6, "text-anchor":"middle", "font-size":18, fill:i<=step ? "white" : "#314734" }, i===6 ? "★" : String(i));
  });
  const [x,y] = points[step];
  const pawn = node("text", { x, y:y-18, "text-anchor":"middle", "font-size":34 }, "🦊");
  if (step && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const [px,py] = points[step-1];
    pawn.animate([{transform:'translate('+(px-x)+'px,'+(py-y)+'px)'},{transform:'translate(0,0)'}], {duration:480,easing:"ease-out"});
  }
  byId("trail-name").textContent = world.name;
  byId("trail-progress").textContent = "Space " + step + " of 6";
}
