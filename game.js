"use strict";

const byId = (id) => document.getElementById(id);
const screens = ["games", "lab", "backup", "treasure", "achievements", "collectibles", "comparison", "story-math", "subtract-levels", "levels", "steps", "play", "result"].map((name) => byId(name + "-screen"));
const levelButtons = [...document.querySelectorAll("[data-level]")];
const progressDots = [...byId("round-dots").children];
const equation = byId("equation");
const equationAddends = byId("equation-addends");
const answerFields = byId("answer-fields");
const answerDigits = [...answerFields.querySelectorAll("input")];
const carryNotes = [...byId("carry-fields").querySelectorAll("input")];
const columnClue = byId("column-clue");
const columnCluePanel = byId("column-clue-panel");
const touchPointer = window.matchMedia("(pointer: coarse)");
const checkButton = byId("check-answer");
const nextButton = byId("next-question");
const hintButton = byId("hint-toggle");
const hintContent = byId("hint-content");
const hintStep = byId("hint-step");
const numberPad = byId("number-pad");
const cheerCard = byId("cheer-card");
const soundToggle = byId("sound-toggle");
const foxStory = byId("fox-story");
const readStoryButton = byId("read-story");
const readProblemButton = byId("read-problem");
const readHintButton = byId("read-hint");
const readClueButton = byId("read-clue");
const feedbackSounds = {
  correct: new Audio("./assets/correct.wav"),
  treasure: new Audio("./assets/treasure.wav"),
  retry: new Audio("./assets/try-again.wav"),
};

const subtractionKey = "subtraction/easy";
const additionInstructions = byId("answer-instructions").textContent.trim();
let progress = loadProgress();
let activeLevel = null;
let activeStep = "";
let activeDigit = answerDigits[0];
let currentSound = null;
const readAloud = createReadAloud(() => currentSound?.pause());

function practiceKey(level, step) {
  return step ? level + "/" + step : level;
}

function currentRound() {
  return progress.rounds[practiceKey(activeLevel, activeStep)];
}

function loadProgress() {
  const progress = { stars: 0, coins: 0, owned: [], rounds: {}, soundEnabled: true, achievements: readAchievements() };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved || typeof saved !== "object") return progress;

    if (Number.isSafeInteger(saved.stars) && saved.stars >= 0) {
      progress.stars = saved.stars;
    }
    progress.coins = Number.isSafeInteger(saved.coins) && saved.coins >= 0 ? saved.coins : progress.stars;
    if (Array.isArray(saved.owned)) {
      progress.owned = figures.filter(figure => saved.owned.includes(figure.id)).map(figure => figure.id);
    }
    progress.achievements = readAchievements(saved.achievements);
    if (validGardenFacts(saved.gardenFacts)) progress.gardenFacts = saved.gardenFacts;
    progress.soundEnabled = saved.soundEnabled !== false;

    if (validJourney(saved.rounds?.journey)) progress.rounds.journey = saved.rounds.journey;
    const subtraction = saved.rounds?.[subtractionKey];
    if (isValidRound(subtraction, { min: 0, max: 19 }, 3) &&
        subtraction.problems.every(([a, b]) => a >= 2 && b < a && b < 10)) {
      progress.rounds[subtractionKey] = subtraction;
    }
    for (const [key, level] of Object.entries(levels)) {
      for (const step of ["", ...Object.keys(level.steps)]) {
        const roundKey = practiceKey(key, step);
        const round = saved.rounds?.[roundKey];
        if (isValidRound(round, level)) progress.rounds[roundKey] = round;
      }
    }
    if (saved.coins === undefined && !/^#(?:backup|restore)(?:\/|$)/.test(location.hash)) {
      localStorage.setItem(storageKey, JSON.stringify({ ...saved, coins: progress.coins }));
    }
  } catch (error) {
    if (!(error instanceof SyntaxError)) showStorageUnavailable();
  }
  return progress;
}

function isValidRound(round, level, length = roundLength) {
  return Array.isArray(round?.problems) &&
    round.problems.length === length &&
    round.problems.every((pair) => Array.isArray(pair) && pair.length === 2 &&
      pair.every((number) => Number.isInteger(number) && number >= level.min && number <= level.max)) &&
    Number.isInteger(round.index) && round.index >= 0 && round.index <= length &&
    typeof round.solved === "boolean";
}

function showStorageUnavailable() {
  byId("save-message").textContent = "Progress is kept while this page is open.";
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    showStorageUnavailable();
  }
}

function updateSoundToggle() {
  soundToggle.setAttribute("aria-pressed", String(progress.soundEnabled));
  byId("sound-label").textContent = progress.soundEnabled ? "Sound on" : "Sound off";
}

function playFeedbackSound(effect) {
  if (!progress.soundEnabled) return;

  currentSound?.pause();
  currentSound = feedbackSounds[effect];
  currentSound.currentTime = 0;
  currentSound.play().catch(() => {
    // Visual feedback is already shown if the browser blocks audio playback.
  });
}

function startRound(levelKey, step = "") {
  if (levelKey === subtractionKey) {
    const problems = [];
    while (problems.length < 3) {
      const a = randomInt(2, 19);
      const b = randomInt(0, Math.min(9, a - 1));
      if (!problems.some(([left, right]) => left === a && right === b)) problems.push([a, b]);
    }
    progress.rounds[subtractionKey] = { problems, index: 0, solved: false };
  } else {
    progress.rounds[practiceKey(levelKey, step)] = makeRound(levelKey, step);
  }
  saveProgress();
}

function openPractice(levelKey, step = "") {
  const key = practiceKey(levelKey, step);
  const round = progress.rounds[key];
  if (!round || round.index === roundLength) startRound(levelKey, step);
  window.location.hash = "addition/" + key;
}

function updateBalances() {
  byId("coin-count").textContent = progress.coins;
  const chests = availableChests();
  byId("home-chest-count").textContent = chests ? " (" + chests + ")" : "";
  const coinUnit = progress.coins === 1 ? "coin" : "coins";
  byId("coin-unit").textContent = coinUnit;
  byId("coin-link").setAttribute("aria-label", "Collectibles shop, " + progress.coins + " " + coinUnit);
  const count = progress.stars;
  const unit = count === 1 ? "star" : "stars";
  byId("star-count").textContent = count;
  byId("star-unit").textContent = unit;
}

function showScreen(name, moveFocus, focusTarget) {
  for (const screen of screens) {
    screen.hidden = screen.id !== name + "-screen";
  }
  if (moveFocus) {
    window.scrollTo(0, 0);
    const target = focusTarget ?? byId(name + "-screen").querySelector("h1");
    target.focus({ preventScroll: true });
  }
}

function renderPracticeSteps(levelKey) {
  const level = levels[levelKey];
  byId("steps-level").textContent = level.name;
  byId("steps-level").className = "level-tag level-" + levelKey;
  const buttons = [...Object.entries(level.steps), ["", mixedPractice]].map(([step, practice]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "level-card practice-card level-" + levelKey;
    const title = document.createElement("span");
    title.className = "level-name";
    title.textContent = practice.name;
    const description = document.createElement("span");
    description.textContent = practice.description;
    const action = document.createElement("span");
    action.className = "level-action";
    const round = progress.rounds[practiceKey(levelKey, step)];
    action.textContent = round && round.index < roundLength ? "Resume" : "Start";
    button.append(title, description, action);
    button.addEventListener("click", () => openPractice(levelKey, step));
    return button;
  });
  byId("practice-options").replaceChildren(...buttons);
}

function renderRoute(focusHeading) {
  if (byId("friend-dialog").open) byId("friend-dialog").close();
  const [game, levelKey, stepKey] = window.location.hash.slice(1).split("/");
  activeLevel = null;
  activeStep = "";
  readAloud.stop();
  updateBalances();

  const rewardNav = byId("reward-nav");
  rewardNav.hidden = !["collectibles", "achievements", "treasure"].includes(game);
  for (const link of rewardNav.querySelectorAll("a")) {
    if (link.hash === "#" + game) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (game === "backup" || game === "restore") {
    showScreen("backup", focusHeading);
    openBackupPage(game === "restore" ? location.hash : "", game === "backup" && levelKey === "restored");
    return;
  }
  if (game === "treasure") {
    renderTreasure();
    showScreen("treasure", focusHeading);
    return;
  }
  if (game === "achievements") {
    renderAchievements();
    showScreen("achievements", focusHeading);
    return;
  }
  if (game === "collectibles") {
    byId("shop-message").textContent = "";
    renderShop();
    showScreen("collectibles", focusHeading);
    return;
  }
  if (Object.hasOwn(labGames, game)) {
    openLab(game);
    showScreen("lab", focusHeading);
    return;
  }
  if (game === "comparison") {
    comparison.open();
    showScreen("comparison", focusHeading);
    return;
  }

  const journey = game === "journey";
  byId("trail").hidden = !journey;
  byId("column-play").hidden = false;
  byId("round-dots").hidden = journey;
  if (journey) {
    activeLevel = "journey";
    if (!currentRound()) {
      progress.rounds.journey = makeJourney();
      saveProgress();
    } else if (upgradeJourneyAdditions(currentRound())) {
      saveProgress();
    }
    const round = currentRound();
    byId("play-title").textContent = "Wonder Trail";
    byId("play-back").href = "#games";
    byId("play-back").textContent = "All games";
    byId("current-level").textContent = "Guide Fox to the star";
    byId("current-level").className = "level-tag level-easy";
    const finished = round.index === round.problems.length;
    byId("column-play").hidden = finished;
    byId("trail-prize").hidden = !finished;
    drawJourney(round);
    if (finished) {
      const world = trailWorlds[round.world];
      byId("trail-emblem").textContent = world.emblem;
      byId("trail-reward").textContent = "You earned the " + world.prize + ", 6 stars and 6 coins!";
    } else {
      renderQuestion();
    }
    showScreen("play", focusHeading, finished ? byId("trail-finish") : byId("play-title"));
    return;
  }
  if (game === "story-math" || (game === "addition" && levelKey === "start")) {
    storyMath.start(game);
    showScreen("story-math", focusHeading);
    return;
  }

  const subtracting = game === "subtraction";
  if (subtracting && levelKey !== "easy") {
    const round = progress.rounds[subtractionKey];
    byId("subtract-easy").querySelector(".level-action").textContent =
      round && round.index < round.problems.length ? "Resume" : "Start";
    showScreen("subtract-levels", focusHeading);
    return;
  }
  if (!subtracting && game !== "addition") {
    showScreen("games", focusHeading);
    return;
  }

  if (!Object.hasOwn(levels, levelKey)) {
    for (const button of levelButtons) {
      const round = progress.rounds[button.dataset.level];
      button.querySelector(".level-action").textContent =
        round && round.index < roundLength ? "Resume" : "Start";
    }
    showScreen("levels", focusHeading);
    return;
  }

  if (!subtracting && stepKey === "steps") {
    renderPracticeSteps(levelKey);
    showScreen("steps", focusHeading);
    return;
  }

  activeLevel = subtracting ? subtractionKey : levelKey;
  const level = levels[levelKey];
  if (!subtracting && Object.hasOwn(level.steps, stepKey)) activeStep = stepKey;
  if (!currentRound()) startRound(activeLevel, activeStep);

  const practice = level.steps[activeStep];
  for (const id of ["play-back", "result-back"]) {
    const link = byId(id);
    link.href = subtracting ? "#subtraction" : practice ? "#addition/" + levelKey + "/steps" : "#addition";
    link.textContent = practice ? "Practice steps" : "Pick a level";
  }

  const round = currentRound();
  if (round.index === round.problems.length) {
    byId("result-message").textContent = "You earned " + round.problems.length + " stars and " + round.problems.length + " coins on " + (practice?.name ?? level.name) + "!";
    [...document.querySelectorAll(".result-stars span")].forEach((star, i) => { star.hidden = i >= round.problems.length; });
    showScreen("result", focusHeading);
    return;
  }

  byId("play-title").textContent = subtracting ? "Subtraction Garden" : "Addition Adventure";
  const levelTag = byId("current-level");
  levelTag.textContent = practice ? level.name + " · " + practice.name : level.name;
  levelTag.className = "level-tag level-" + levelKey;
  renderQuestion();
  const firstDigit = !round.solved && !touchPointer.matches ? answerDigits[0] : null;
  showScreen("play", focusHeading || firstDigit !== null, firstDigit);
}

function renderAddend(id, number, sign = "", width = String(number).length) {
  const digits = [...String(number)].reverse().map((digit) => {
    const cell = document.createElement("span");
    cell.textContent = digit;
    return cell;
  });
  if (sign) {
    while (digits.length < width) digits.push(document.createElement("span"));
    const plus = document.createElement("span");
    plus.className = "addition-sign";
    plus.textContent = sign;
    digits.push(plus);
  }
  byId(id).replaceChildren(...digits);
}

function selectDigit(digit, moveFocus = false) {
  if (!digit || digit.hidden) return;

  activeDigit.classList.remove("current-digit");
  activeDigit = digit;
  digit.classList.toggle("current-digit", !digit.readOnly);

  if (moveFocus) {
    if (document.activeElement === digit) digit.select();
    else digit.focus({ preventScroll: true });
  }
}

function selectAnswerDigit(place, moveFocus = false) {
  selectDigit(answerDigits[place], moveFocus);
}

function saveWork() {
  const round = currentRound();
  round.draft = answerDigits.map((digit) => digit.value);
  round.notes = carryNotes.map((digit) => digit.value);
  saveProgress();
}

function clearColumnClue() {
  resetReading(readClueButton, "clue-audio-status");
  columnCluePanel.hidden = true;
  columnClue.textContent = "";
  answerFields.querySelector(".needs-review")?.classList.remove("needs-review");
  answerFields.removeAttribute("aria-invalid");
}

function markColumn(place, clue, moveFocus, incorrect = false) {
  clearColumnClue();
  if (incorrect) answerFields.setAttribute("aria-invalid", "true");
  answerDigits[place].classList.add("needs-review");
  columnCluePanel.hidden = false;
  columnClue.textContent = clue;
  selectAnswerDigit(place, moveFocus);
}

function digitValue(value) {
  return typeof value === "string" ? value.replace(/\D/g, "").slice(0, 1) : "";
}

function editDigit(field, value, moveFocus) {
  field.value = value;
  if (field.classList.contains("needs-review")) clearColumnClue();
  saveWork();
  if (!value) return;

  const place = answerDigits.indexOf(field);
  if (place === -1) {
    selectAnswerDigit(carryNotes.indexOf(field) + 1, moveFocus);
  } else {
    const nextPlace = answerDigits[place + 1]?.hidden === false ? place + 1 : place;
    selectAnswerDigit(nextPlace, moveFocus);
  }
}

function eraseDigit(field, moveFocus) {
  const place = answerDigits.indexOf(field);
  const target = place > 0 && !field.value ? answerDigits[place - 1] : field;
  editDigit(target, "", moveFocus);
  selectDigit(target, moveFocus);
}

function isSubtractionQuestion() {
  const round = currentRound();
  return activeLevel === subtractionKey || round.kinds?.[round.index] === "subtract";
}

function renderQuestion() {
  readAloud.stop();
  byId("problem-audio-status").textContent = "";
  const round = currentRound();
  const [left, right] = round.problems[round.index];
  const subtracting = isSubtractionQuestion();
  byId("answer-label").textContent = subtracting ? "What is the difference?" : "What is the sum?";
  byId("answer-instructions").textContent = subtracting
    ? "Start in the ones box on the right. Leave the tens box empty if you don’t need it."
    : additionInstructions;
  equation.querySelector(".carry-work").hidden = subtracting;
  const questionNumber = round.index + 1;

  byId("question-number").textContent = "Question " + questionNumber + " of " + round.problems.length;
  progressDots.forEach((dot, index) => {
    dot.hidden = index >= round.problems.length;
    dot.classList.toggle("solved", index < round.index || (index === round.index && round.solved));
    dot.classList.toggle("current", index === round.index && !round.solved);
  });
  byId("equation-text").textContent = left + (subtracting ? " − " : " + ") + right + " =";
  renderAddend("top-addend", left);
  renderAddend("bottom-addend", right, subtracting ? "−" : "+", String(left).length);
  const requiredPlaces = String(left).length;
  const solvedDigits = round.solved ? [...String(subtracting ? left - right : left + right)].reverse() : [];
  answerDigits.forEach((digit, place) => {
    digit.hidden = subtracting ? place >= requiredPlaces : place > requiredPlaces;
    digit.value = digit.hidden ? "" : (round.solved ? solvedDigits[place] ?? "" : digitValue(round.draft?.[place]));
    digit.readOnly = round.solved;
    digit.classList.toggle("carry-digit", place === requiredPlaces);
  });
  carryNotes.forEach((note, index) => {
    note.hidden = subtracting || index >= requiredPlaces;
    note.value = note.hidden ? "" : digitValue(round.notes?.[index]);
    note.readOnly = round.solved;
  });
  renderStory(round, left, right);
  clearColumnClue();
  selectAnswerDigit(0);
  numberPad.disabled = round.solved;
  checkButton.hidden = round.solved;
  nextButton.hidden = !round.solved;
  nextButton.textContent = questionNumber === round.problems.length ? "See your rewards" : "Next question";
  hintButton.hidden = round.solved;
  hintStep.replaceChildren();
  setHintOpen(false);

  if (round.solved) {
    setFeedback("Nice work!", "You earned a star and a coin.");
  } else {
    setFeedback("You’ve got this!", "Each correct answer earns a star and a coin.");
  }
}

function setHintOpen(open) {
  if (!open) resetReading(readHintButton, "hint-audio-status");
  hintContent.hidden = !open;
  hintButton.textContent = open ? "Hide hint" : "Show hint";
  hintButton.setAttribute("aria-expanded", String(open));
}

function showHint() {
  if (!hintContent.hidden) {
    setHintOpen(false);
    return;
  }

  if (!hintStep.childElementCount) {
    const round = currentRound();
    if (isSubtractionQuestion()) {
      const [a, b] = round.problems[round.index];
      const instruction = document.createElement("p");
      instruction.textContent = "Cross out " + b + (b === 1 ? " apple." : " apples.") + " Count the apples left.";
      hintStep.dataset.spoken = instruction.textContent;
      hintStep.append(instruction, makeCounterGroup(a, "apple", "🍎"));
    } else buildAdditionHint(hintStep, columnWork(...round.problems[round.index]), () => {
      resetReading(readHintButton, "hint-audio-status");
    });
  }
  setHintOpen(true);
  hintContent.scrollIntoView({ block: "nearest" });
}

function resetReading(button, statusId) {
  readAloud.stop(button);
  byId(statusId).textContent = "";
}

function renderStory(round, left, right) {
  const story = activeLevel !== "journey" && activeLevel !== subtractionKey && round.index === roundLength - 1 ? getStory(activeLevel, round.story) : null;
  const showStory = story?.pair[0] === left && story.pair[1] === right;
  foxStory.hidden = !showStory;
  readProblemButton.hidden = showStory;
  answerDigits[0].setAttribute("aria-describedby", showStory ? "story-text equation-text" : "equation-text");
  if (!showStory) return;

  byId("story-text").textContent = story.text;
  byId("story-audio-status").textContent = "";
  byId("story-groups").replaceChildren(makeStoryGroup(left, story.item), makeStoryGroup(right, story.item));
  readStoryButton.dataset.recording = story.audio;
}

function setFeedback(title, message, animation) {
  byId("feedback-title").textContent = title;
  byId("feedback-text").textContent = message;
  cheerCard.classList.remove("celebrate", "try-again");
  if (animation) {
    // Restart the animation when the same response occurs twice in a row.
    void cheerCard.offsetWidth;
    cheerCard.classList.add(animation);
  }
}

function checkAnswer(event) {
  event.preventDefault();
  const round = currentRound();
  if (!round || round.solved || round.index >= round.problems.length) return;

  readAloud.stop();
  const [left, right] = round.problems[round.index];
  const requiredPlaces = String(left).length;
  const requiredDigits = isSubtractionQuestion() ? String(left - right).length : requiredPlaces;
  const missingPlace = answerDigits.findIndex((digit, place) => place < requiredDigits && !digit.value);
  const moveFocus = !touchPointer.matches || answerFields.contains(document.activeElement);
  if (missingPlace !== -1) {
    setFeedback("Keep going!", "Fill in the highlighted box.");
    markColumn(missingPlace, "Fill in the " + placeNames[missingPlace] + " box.", moveFocus);
    return;
  }

  const subtracting = isSubtractionQuestion();
  const columns = subtracting
    ? Array.from(String(left - right).padStart(requiredPlaces, "0")).reverse().map(digit => ({ digit: Number(digit) }))
    : columnWork(left, right);
  const wrongPlace = columns.findIndex((column, place) => Number(answerDigits[place].value) !== column.digit);
  if (wrongPlace !== -1) {
    const column = columns[wrongPlace];
    let clue = "Check the " + placeNames[wrongPlace] + ". Add the two digits in that column.";
    if (column.incoming) {
      clue = "Check the " + placeNames[wrongPlace] + ". Did you include the 1 you carried from the " +
        placeNames[wrongPlace - 1] + "?";
    }
    if (wrongPlace === requiredPlaces) {
      clue = "Check the extra box on the left. Use it for a carry from the " + placeNames[wrongPlace - 1] + ".";
    }
    if (subtracting) clue = "Check the " + placeNames[wrongPlace] + " box. Use the apple hint to count what is left.";
    setFeedback("Try again!", "Take another look at the highlighted column.", "try-again");
    markColumn(wrongPlace, clue, moveFocus, true);
    playFeedbackSound("retry");
    return;
  }

  if (activeLevel === "journey") {
    round.index++;
    delete round.draft;
    delete round.notes;
    awardAnswer("journey");
    const finished = round.index === round.problems.length;
    renderRoute(finished);
    playFeedbackSound(finished ? "treasure" : "correct");
    if (!finished) {
      setFeedback("One step closer!", "Fox moved ahead. Try the next question.", "celebrate");
      selectAnswerDigit(0, !touchPointer.matches);
    }
    return;
  }
  round.solved = true;
  awardAnswer(activeLevel === subtractionKey ? "subtraction" : "addition");
  renderQuestion();
  setFeedback("Nice work!", "You earned a star and a coin.", "celebrate");
  playFeedbackSound("correct");
  nextButton.focus({ preventScroll: true });
}

function nextQuestion() {
  const round = currentRound();
  if (!round?.solved) return;

  round.index++;
  round.solved = false;
  delete round.draft;
  delete round.notes;
  saveProgress();

  if (round.index === round.problems.length) {
    renderRoute(true);
  } else {
    renderQuestion();
    const question = foxStory.hidden ? equationAddends : foxStory;
    question.scrollIntoView({ block: "nearest" });
    if (!touchPointer.matches) {
      selectAnswerDigit(0, true);
    } else {
      equationAddends.focus({ preventScroll: true });
    }
  }
}

byId("new-trail").addEventListener("click", () => {
  progress.rounds.journey = makeJourney(currentRound().world);
  saveProgress();
  renderRoute(true);
});

byId("subtract-easy").addEventListener("click", () => {
  const round = progress.rounds[subtractionKey];
  if (!round || round.index === round.problems.length) startRound(subtractionKey);
  window.location.hash = subtractionKey;
});

for (const button of levelButtons) {
  button.addEventListener("click", () => openPractice(button.dataset.level));
}

equation.addEventListener("focusin", (event) => {
  if (!event.target.matches("input")) return;
  selectDigit(event.target);
  event.target.select();
});

equation.addEventListener("click", (event) => {
  if (event.target.matches("input")) event.target.select();
});

equation.addEventListener("input", (event) => {
  editDigit(event.target, digitValue(event.target.value), true);
});

equation.addEventListener("keydown", (event) => {
  const field = event.target;
  if (!field.matches("input") || field.readOnly || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

  const isNote = carryNotes.includes(field);
  const row = isNote ? carryNotes : answerDigits;
  const place = row.indexOf(field);
  switch (event.key) {
    case "Backspace":
      eraseDigit(field, true);
      break;
    case "ArrowLeft":
      selectDigit(row[place + 1], true);
      break;
    case "ArrowRight":
      selectDigit(row[place - 1], true);
      break;
    case "ArrowUp":
      if (isNote || place === 0) return;
      selectDigit(carryNotes[place - 1], true);
      break;
    case "ArrowDown":
      if (!isNote) return;
      selectAnswerDigit(place + 1, true);
      break;
    case "Enter":
      if (!isNote) return;
      selectAnswerDigit(place + 1, true);
      break;
    default:
      return;
  }
  event.preventDefault();
});

numberPad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button || numberPad.disabled) return;

  const moveFocus = !touchPointer.matches && event.detail > 0;
  if (button.id === "erase") {
    eraseDigit(activeDigit, moveFocus);
  } else {
    editDigit(activeDigit, button.dataset.digit, moveFocus);
  }
});

byId("answer-form").addEventListener("submit", checkAnswer);
hintButton.addEventListener("click", showHint);
nextButton.addEventListener("click", nextQuestion);
readStoryButton.addEventListener("click", () => {
  readAloud.toggle(readStoryButton, byId("story-audio-status"), byId("story-text").textContent,
    readStoryButton.dataset.recording);
});
readProblemButton.addEventListener("click", () => {
  const round = currentRound();
  const [left, right] = round.problems[round.index];
  const instructions = byId("answer-instructions").textContent.trim();
  const text = "What is " + left + (isSubtractionQuestion() ? " minus " : " plus ") + right + "? " + instructions;
  readAloud.toggle(readProblemButton, byId("problem-audio-status"), text);
});
readHintButton.addEventListener("click", () => {
  readAloud.toggle(readHintButton, byId("hint-audio-status"), hintStep.dataset.spoken);
});
readClueButton.addEventListener("click", () => {
  readAloud.toggle(readClueButton, byId("clue-audio-status"), columnClue.textContent);
});
soundToggle.addEventListener("click", () => {
  progress.soundEnabled = !progress.soundEnabled;
  if (!progress.soundEnabled) currentSound?.pause();
  updateSoundToggle();
  saveProgress();
});
byId("play-again").addEventListener("click", () => {
  startRound(activeLevel, activeStep);
  renderRoute(true);
});

function awardAnswer(game) {
  const reward = 1 + recordAchievementAnswer(game);
  progress.stars += reward;
  progress.coins += reward;
  saveProgress();
  updateBalances();
}

const storyMath = createStoryMath(byId, readAloud, playFeedbackSound, awardAnswer);
const comparison = createComparisonGame();

window.addEventListener("storage", event => {
  if (event.key !== storageKey || !event.newValue) return;
  const latest = loadProgress();
  progress.coins = latest.coins;
  progress.stars = latest.stars;
  progress.owned = latest.owned;
  if (latest.gardenFacts) progress.gardenFacts = latest.gardenFacts;
  progress.achievements = latest.achievements;
  refreshAchievementsIfVisible();
  updateBalances();
  if (!byId("collectibles-screen").hidden) renderShop();
  if (!byId("treasure-screen").hidden) renderTreasure();
});

window.addEventListener("hashchange", () => renderRoute(true));
updateSoundToggle();
renderRoute(false);
