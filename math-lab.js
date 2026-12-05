"use strict";

function validGardenFacts(value) {
  return Array.isArray(value) && value.length <= 100 && new Set(value).size === value.length &&
    value.every(n => Number.isInteger(n) && n >= 0 && n < 100);
}

function labElement(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}

function labButton(text, action, label) {
  const button = labElement("button", text, "lab-tool");
  button.type = "button";
  if (label) button.setAttribute("aria-label", label);
  button.addEventListener("click", action);
  return button;
}

function arrayChallenge(stage) {
  const upper = [5, 7, 10][stage];
  const candidates = [];
  for (let r = 2; r <= upper; r++) {
    for (let c = 3; c <= upper; c++) {
      if (!progress.gardenFacts?.includes((r-1)*10+c-1)) candidates.push([r,c]);
    }
  }
  let [rows, cols] = candidates.length ? candidates[randomInt(0,candidates.length-1)] : [randomInt(2,upper), upper];
  let counted = 0;
  const fact = () => (rows-1)*10 + cols-1;
  function choose(r,c) {
    rows = r;
    cols = c;
    counted = 0;
    byId("lab-answer").value = "";
    byId("lab-feedback").textContent = "";
    readAloud.stop();
    drawLab();
  }
  return {
    prompt: () => "How many flowers are in " + rows + " rows of " + cols + "?",
    label: () => rows + " × " + cols + " =",
    hint: () => "Tap the flower rows from top to bottom. Each row adds " + cols + " more.",
    check: n => n === rows*cols ? "" : "Try counting equal groups. How many flowers does each row add?",
    credit() {
      progress.gardenFacts ??= [];
      if (!progress.gardenFacts.includes(fact())) progress.gardenFacts.push(fact());
    },
    draw(board) {
      board.append(labElement("p","Choose a row and column, or try the garden shown."));
      const layout = labElement("div",undefined,"array-layout");
      const table = labElement("table",undefined,"fact-table");
      table.setAttribute("aria-label","Multiplication garden, rows and columns 1 through 10");
      const axes = table.insertRow();
      axes.append(labElement("th","×"));
      function axis(parent,n,isRow) {
        const th = labElement("th");
        th.scope = isRow ? "row" : "col";
        const btn = labButton(String(n),() => isRow ? choose(n,cols) : choose(rows,n), (isRow ? "Row " : "Column ") + n);
        btn.setAttribute("aria-pressed", String(n === (isRow ? rows : cols)));
        th.append(btn);
        parent.append(th);
      }
      for (let c=1;c<=10;c++) axis(axes,c,false);
      for (let r=1;r<=10;r++) {
        const tr = table.insertRow();
        axis(tr,r,true);
        for (let c=1;c<=10;c++) {
          const td = tr.insertCell();
          const known = progress.gardenFacts?.includes((r-1)*10+c-1);
          if (r===rows && c===cols) {
            td.className="chosen-fact";
            td.textContent=labSolved ? r*c : "?";
          } else if (known) td.textContent=r*c;
        }
      }
      const garden = labElement("div",undefined,"flower-bed");
      const tally = labElement("p", counted ? counted + " rows counted: " + counted*cols + " flowers" : "Tap a row to count its flowers.");
      tally.setAttribute("role","status");
      const rowButtons=[];
      for (let r=1;r<=rows;r++) {
        const row=labButton("",()=>{
          counted=r;
          rowButtons.forEach((btn,i)=>btn.classList.toggle("counted",i<r));
          tally.textContent = Array.from({length:r},(_,i)=>(i+1)*cols).join(", ") + " flowers";
        },"Count through row " + r + ", " + cols + " flowers per row");
        row.className="flower-row";
        for (let i=0;i<cols;i++) row.append(labElement("span",undefined,"garden-flower"));
        rowButtons.push(row);
        garden.append(row);
      }
      garden.append(tally,labButton("Turn the garden",()=>choose(cols,rows)));
      layout.append(table,garden);
      board.append(layout);
    }
  };
}

function workshopChallenge(stage, previous) {
  const target = stage===1 ? previous.target : randomInt(stage===0?2:4,stage===0?6:9)*10+randomInt(1,9);
  const tens=Math.floor(target/10), ones=target%10;
  const wanted=stage===1 ? tens-1 : tens;
  let bundles=[0,tens,tens-2][stage], sticks=[0,ones,ones+20][stage];
  return {
    target,
    prompt: () => stage===0 ? "Build " + target + " with as many bundles of ten as you can." :
      "Show " + target + " using exactly " + wanted + (wanted===1?" bundle.":" bundles."),
    label: () => "",
    hint: () => [
      "Add one bundle for each ten. Then add the loose sticks you need.",
      "Untie a bundle. You will still have the same number of sticks.",
      "Each group of 10 loose sticks can become a bundle. Try tying them together."
    ][stage],
    check() {
      if (bundles*10+sticks!==target) return "Count by tens for the bundles, then count the loose sticks. Aim for " + target + ".";
      if (bundles!==wanted) return "Your total is right! Can you show it with " + wanted + " bundles?";
      return "";
    },
    draw(board) {
      const tray=labElement("div",undefined,"stick-tray");
      const wood=labElement("div",undefined,"wood-groups");
      const tally=labElement("p");
      tally.setAttribute("role","status");
      const tools=labElement("div",undefined,"lab-actions");
      function control(text,change,enabled) {
        const btn=labButton(text,()=>{change();refresh();});
        tools.append(btn);
        return ()=>{btn.disabled=!enabled();};
      }
      const controls=[
        control("+ Bundle",()=>bundles++,()=>bundles<10),
        control("− Bundle",()=>bundles--,()=>bundles>0),
        control("+ Stick",()=>sticks++,()=>sticks<99),
        control("− Stick",()=>sticks--,()=>sticks>0),
        control("Untie a bundle",()=>{bundles--;sticks+=10;},()=>bundles>0&&sticks<=89),
        control("Tie 10 sticks",()=>{bundles++;sticks-=10;},()=>sticks>=10&&bundles<10)
      ];
      function refresh() {
        wood.replaceChildren();
        for(let i=0;i<bundles;i++){
          const bundle=labElement("span",undefined,"wood-bundle");
          for(let j=0;j<10;j++)bundle.append(labElement("i"));
          wood.append(bundle);
        }
        for(let i=0;i<sticks;i++)wood.append(labElement("i",undefined,"single-stick"));
        tally.textContent=bundles+" "+(bundles===1?"bundle":"bundles")+" of ten and "+sticks+" loose "+(sticks===1?"stick":"sticks");
        controls.forEach(update=>update());
      }
      wood.setAttribute("aria-hidden","true");
      tray.append(wood,tally);
      board.append(tray,tools);
      refresh();
    }
  };
}

function hopChallenge(stage) {
  const ten=stage===0?10:randomInt(1,2)*10;
  const low=ten-randomInt(2,6), high=ten+randomInt(2,6);
  const start=stage===0?low:high, end=stage===0?high:low;
  const distance=high-low;
  const origin=stage===2?end:start;
  const destination=stage===2?start:end;
  let position=origin;
  let visited=[origin];
  const prompt=[
    "Frog is on " + start + ". How far forward is " + end + "?",
    "Frog starts on " + start + " and hops back " + distance + ". Where does Frog land?",
    "Frog hopped back " + distance + " and landed on " + end + ". Where did Frog start?"
  ][stage];
  return {
    prompt:()=>prompt,
    label:()=>["Spaces hopped","Landing number","Starting number"][stage],
    hint:()=>stage===2 ? "Work backward from the ending. Undo the backward hop by moving forward." :
      "Try a hop to " + ten + " first. Count spaces between numbers as you hop.",
    check(n) {
      if(position!==destination)return "Try the hops on the number line first. " + prompt;
      return n===[distance,end,start][stage] ? "" : stage===0 ?
        "Count the spaces Frog traveled, starting with zero at the first pad." : "Read the number under Frog.";
    },
    draw(board) {
      const line=labElement("div",undefined,"pond-line");
      line.setAttribute("aria-hidden","true");
      const ticks=[];
      for(let n=ten-10;n<=ten+10;n++){
        const tick=labElement("div",undefined,"pond-tick");
        if(n%5===0)tick.append(labElement("span",String(n)));
        ticks.push(tick);
        line.append(tick);
      }
      const frog=labElement("img");
      frog.src="./assets/math-lab/hops.webp";frog.alt="";frog.className="pond-frog";
      line.append(frog);
      const log=labElement("p",undefined,"hop-log");log.setAttribute("role","status");
      const actions=labElement("div",undefined,"lab-actions");
      const steps=[-5,-2,-1,1,2,5];
      const buttons=steps.map(step=>labButton((step>0?"+":"−")+Math.abs(step),()=>move(position+step),
        "Hop "+Math.abs(step)+(step>0?" forward":" back")));
      const bridge=labButton("Hop to "+ten,()=>move(ten));
      function refresh(){
        const offset=position-(ten-10);
        frog.style.left=((offset+.5)/21*100)+"%";
        ticks.forEach((tick,i)=>tick.classList.toggle("visited",visited.includes(ten-10+i)));
        log.textContent="Frog’s path: "+visited.join(" → ");
        buttons.forEach((btn,i)=>{btn.disabled=position+steps[i]<ten-10||position+steps[i]>ten+10;});
        bridge.disabled=position===ten;
      }
      function move(n){position=n;visited.push(n);refresh();}
      actions.append(...buttons,bridge,labButton("Start hops again",()=>{position=origin;visited=[origin];refresh();}));
      board.append(line,log,actions);refresh();
    }
  };
}

const labGames = {
  array:{title:"Array Garden", make:arrayChallenge},
  workshop:{title:"Build-a-Number Workshop", make:workshopChallenge},
  hops:{title:"Mystery Number Hops", make:hopChallenge}
};
let labGame, labStage, labTask, labSolved;
function openLab(game) {
  labGame=game;
  labStage=0;
  byId("lab-title").textContent=labGames[game].title;
  byId("lab-mascot").src="./assets/math-lab/"+game+".webp";
  startLabTask();
}
function startLabTask() {
  labSolved=false;
  labTask=labGames[labGame].make(labStage,labTask);
  byId("lab-feedback").textContent=byId("lab-audio").textContent=byId("lab-answer").value="";
  drawLab();
}
function drawLab() {
  const board=byId("lab-board");
  board.replaceChildren();
  board.hidden=byId("lab-form").hidden=byId("lab-hint").hidden=false;
  byId("lab-next").hidden=!labSolved;
  byId("lab-count").textContent="Challenge "+(labStage+1)+" of 3";
  byId("lab-prompt").textContent=labTask.prompt();
  byId("lab-label").textContent=labTask.label();
  byId("lab-label").hidden=byId("lab-answer").hidden=labGame==="workshop";
  byId("lab-answer").disabled=byId("lab-check").disabled=labSolved;
  byId("lab-hint").hidden=labSolved;
  labTask.draw(board);
}
function labMessage(text){byId("lab-feedback").textContent=text;}
document.getElementById("lab-form").addEventListener("submit",event=>{
  event.preventDefault();
  if(labSolved)return;
  const value=byId("lab-answer").value.trim();
  const clue=labGame!=="workshop"&&!value ? "Enter your answer first." : labTask.check(Number(value));
  readAloud.stop();
  if(clue){labMessage(clue);playFeedbackSound("retry");return;}
  labSolved=true;
  labTask.credit?.();
  awardAnswer(labGame);
  playFeedbackSound("correct");
  if(labGame==="array")drawLab();
  byId("lab-board").querySelectorAll("button").forEach(btn=>{btn.disabled=true;});
  byId("lab-answer").disabled=byId("lab-check").disabled=true;
  byId("lab-hint").hidden=true;
  labMessage("You earned a star and a coin!");
  const next=byId("lab-next");
  next.textContent=labStage===2?"Finish round":"Next challenge";
  next.hidden=false;next.focus();
});
document.getElementById("lab-next").addEventListener("click",()=>{
  readAloud.stop();
  if(labStage===3){openLab(labGame);}
  else if(++labStage===3){
    byId("lab-count").textContent="Round complete";
    byId("lab-prompt").textContent="You earned 3 stars and 3 coins!";
    byId("lab-board").hidden=byId("lab-form").hidden=true;
    labMessage("");byId("lab-next").textContent="Play again";
  }else startLabTask();
  byId("lab-prompt").focus();
});
document.getElementById("lab-hint").addEventListener("click",()=>labMessage(labTask.hint()));
document.getElementById("lab-read").addEventListener("click",()=>{
  readAloud.toggle(byId("lab-read"),byId("lab-audio"),byId("lab-prompt").textContent+" "+byId("lab-feedback").textContent);
});
