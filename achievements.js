"use strict";

const gameBadges = [
  ["addition", "Addition Adventure", "Bead Counter", "addition"],
  ["story-math", "Story Math", "Story Solver", "story"],
  ["subtraction", "Subtraction Garden", "Apple Picker", "subtraction"],
  ["journey", "Wonder Trail", "Trail Guide", "journey"],
  ["array", "Array Garden", "Flower Grower", "array"],
  ["workshop", "Build-a-Number Workshop", "Bundle Builder", "workshop"],
  // Retain this retired game ID for saved counts, chest totals, and backups.
  ["hops", "Mystery Number Hops", "Pond Hopper", "hops"],
  ["comparison", "Compare It!", "Balance Keeper", "comparison"],
];

function localDay(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

function readGameCounts(saved) {
  const counts = {};
  for (const [game] of gameBadges) {
    const value = saved?.[game];
    counts[game] = Number.isSafeInteger(value) && value >= 0 ? value : 0;
  }
  return counts;
}

function readAchievements(saved, day = localDay()) {
  return {
    lifetime: readGameCounts(saved?.lifetime),
    day,
    daily: readGameCounts(saved?.day === day ? saved.daily : null),
  };
}

const achievementGoals = [
  { title:"Sunny Start", icon:"sun", group:"daily", description:"Answer 5 questions correctly today.", target:5, bonus:3,
    count: stats => Object.values(stats.daily).reduce((sum, count) => sum + count, 0) },
  { title:"Garden Explorer", icon:"variety", group:"daily", description:"Answer correctly in 2 different games today.", target:2, bonus:2,
    count: stats => Object.values(stats.daily).filter(n => n > 0).length },
  ...gameBadges.map(([game, name, title, icon]) => ({
    title, icon, retired:game === "hops", group:"lifetime", description:"Answer 100 questions correctly in " + name + ".",
    target:100, bonus:15, count: stats => stats.lifetime[game],
  })),
];

function currentAchievements() {
  const today = localDay();
  if (progress.achievements.day !== today) {
    progress.achievements = readAchievements(progress.achievements, today);
  }
  return progress.achievements;
}

let awardNoticeTimer;
function recordAchievementAnswer(game) {
  const stats = currentAchievements();
  const unfinished = achievementGoals.filter(goal => goal.count(stats) < goal.target);
  stats.daily[game]++;
  stats.lifetime[game]++;
  const earned = unfinished.filter(goal => goal.count(stats) >= goal.target);
  const chestEarned = lifetimeAnswerCount() % answersPerChest === 0;
  if (!earned.length && !chestEarned) return 0;
  const bonus = earned.reduce((sum, goal) => sum + goal.bonus, 0);
  const notice = byId("achievement-notice");
  const messages = [];
  if (earned.length) messages.push(earned.map(goal => goal.title).join(" and ") + " earned! Bonus: " + bonus + " stars and " + bonus + " coins.");
  if (chestEarned) messages.push("You earned a treasure chest!");
  if (chestEarned) {
    const link = document.createElement("a");
    link.href = "#treasure";
    link.append(messages.join(" ") + " ");
    const action = document.createElement("u");
    action.textContent = "Go to Treasure Chests";
    link.append(action);
    notice.replaceChildren(link);
  } else {
    notice.textContent = messages.join(" ");
  }
  clearTimeout(awardNoticeTimer);
  awardNoticeTimer = setTimeout(() => {
    const link = notice.querySelector("a");
    if (link && document.activeElement === link) {
      link.addEventListener("blur", () => link.remove(), { once: true });
    } else {
      notice.replaceChildren();
    }
  }, 8000);
  return bonus;
}

let achievementDayTimer;
function renderAchievements() {
  const stats = currentAchievements();
  for (const group of ["daily", "lifetime"]) {
    const cards = achievementGoals.filter(goal => goal.group === group && (!goal.retired || goal.count(stats) > 0)).map(goal => {
      const count = Math.min(goal.target, goal.count(stats));
      const earned = count === goal.target;
      const card = document.createElement("li");
      card.className = "achievement-card";
      card.classList.toggle("earned", earned);
      const art = document.createElement("img");
      art.src = (goal.retired || Object.hasOwn(labGames, goal.icon) ? "./assets/math-lab/" : "./assets/achievements/") + goal.icon + ".webp";
      art.alt = "";
      art.width = art.height = 88;
      const title = document.createElement("h3");
      title.textContent = goal.title;
      const description = document.createElement("p");
      description.textContent = goal.retired ? "Your progress in Mystery Number Hops before the game was retired." : goal.description;
      const meter = document.createElement("progress");
      meter.max = goal.target;
      meter.value = count;
      meter.setAttribute("aria-label", goal.title);
      const status = document.createElement("strong");
      status.textContent = earned ? "Earned!" : count + " of " + goal.target;
      const reward = document.createElement("p");
      reward.textContent = (earned ? "Awarded " : "Bonus: ") + goal.bonus + " stars and " + goal.bonus + " coins";
      card.append(art, title, description, meter, status, reward);
      return card;
    });
    byId("achievement-" + group).replaceChildren(...cards);
  }
  clearTimeout(achievementDayTimer);
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  achievementDayTimer = setTimeout(refreshAchievementsIfVisible, midnight.getTime() - Date.now() + 50);
}

function refreshAchievementsIfVisible() {
  if (!document.hidden && !byId("achievements-screen").hidden) renderAchievements();
}

document.addEventListener("visibilitychange", refreshAchievementsIfVisible);

window.addEventListener("hashchange", () => {
  if (location.hash === "#treasure" && byId("achievement-notice").querySelector("a")) {
    clearTimeout(awardNoticeTimer);
    byId("achievement-notice").replaceChildren();
  }
});
