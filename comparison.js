"use strict";

// Positive operands keep both operations meaningful. Keep totals within 20 for early learners.
function comparisonExpressions() {
  const expressions = [];
  for (let a = 1; a <= 19; a++) {
    for (let b = 1; b <= 9; b++) {
      if (a + b <= 20) expressions.push({ a, b, op: "+", value: a + b });
      if (a >= b) expressions.push({ a, b, op: "−", value: a - b });
    }
  }
  return expressions;
}

function makeComparisonRound() {
  const expressions = comparisonExpressions();
  const pick = options => options[randomInt(0, options.length - 1)];
  return shuffle([">", "=", "<"]).map(sign => {
    // Interior totals always have nearby values on either side and multiple equal expressions.
    const left = pick(expressions.filter(e => e.value >= 2 && e.value <= 18));
    const right = pick(expressions.filter(e => {
      const difference = left.value - e.value;
      if (Math.abs(difference) > 5) return false;
      if (sign === ">") return difference > 0;
      if (sign === "<") return difference < 0;
      const sameExpression = left.op === e.op && (left.a === e.a ||
        (e.op === "+" && left.a === e.b));
      return difference === 0 && !sameExpression;
    }));
    return { left, right, sign };
  });
}

function createComparisonGame() {
  const answers = [...document.querySelectorAll("[data-compare]")];
  const next = byId("compare-next");
  const feedback = byId("compare-feedback");
  const read = byId("compare-read");
  const audio = byId("compare-audio");
  let problems, index, solved;

  function expression(e, spoken = false) {
    const op = spoken ? (e.op === "+" ? "plus" : "minus") : e.op;
    return [e.a, op, e.b].join(" ");
  }

  function render() {
    readAloud.stop();
    const done = index === problems.length;
    byId("compare-play").hidden = done;
    byId("compare-count").textContent = done ? "Round complete" : "Question " + (index + 1) + " of 3";
    next.hidden = !done;
    next.textContent = done ? "Play again" : index === 2 ? "See your rewards" : "Next question";
    audio.textContent = "";
    feedback.textContent = done ? "You earned 3 stars and 3 coins!" : "";
    if (done) return;
    const {left, right} = problems[index];
    byId("compare-left").textContent = expression(left);
    byId("compare-right").textContent = expression(right);
    byId("compare-middle").textContent = "?";
    for (const button of answers) button.disabled = false;
    byId("compare-hint").hidden = false;
    solved = false;
  }
  function start() {
    problems = makeComparisonRound();
    index = 0;
    render();
  }
  for (const button of answers) {
    button.addEventListener("click", () => {
      if (solved) return;
      readAloud.stop();
      const correct = button.dataset.compare === problems[index].sign;
      playFeedbackSound(correct ? "correct" : "retry");
      if (!correct) {
        feedback.textContent = "Try again. Work out each side, then compare your two numbers.";
        return;
      }
      solved = true;
      awardAnswer("comparison");
      byId("compare-middle").textContent = problems[index].sign;
      feedback.textContent = "That’s right! You earned a star and a coin.";
      for (const choice of answers) choice.disabled = true;
      byId("compare-hint").hidden = true;
      next.hidden = false;
      next.focus();
    });
  }
  byId("compare-hint").addEventListener("click", () => {
    readAloud.stop();
    const {left, right} = problems[index];
    feedback.textContent = "The left side makes " + left.value + ". On the right, start at " +
      right.a + " and count " + (right.op === "+" ? "forward " : "back ") + right.b + ".";
  });
  read.addEventListener("click", () => {
    const {left, right, sign} = problems[index];
    const words = { ">": "is greater than", "<": "is less than", "=": "is equal to" };
    const prompt = solved ? expression(left, true) + " " + words[sign] + " " + expression(right, true)
      : "Left side, " + expression(left, true) + ". Right side, " + expression(right, true) + ". Which sign goes in the middle?";
    readAloud.toggle(read, audio, prompt + ". " + feedback.textContent);
  });
  next.addEventListener("click", () => {
    if (index === problems.length) start();
    else { index++; render(); }
    if (index === problems.length) next.focus();
    else byId("compare-question").focus();
  });
  return { open() { if (!problems || index === problems.length) start(); } };
}
