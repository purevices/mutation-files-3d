const team = [
  { name: "Jharold Kurt C. Ceniza", character: "joker" },
  { name: "Aeron Johann L. Jumpay", character: "skull" },
  { name: "Asia Fahima A. Papaladun", character: "queen" },
  { name: "Rhain Laurence C. Ramos" },
  { name: "Akiesha Eunice M. Caraan" },
  { name: "Mcbrian Kyle Q. Magbalon" },
  { name: "Chantielle Airam I. Maang" },
  { name: "Mariette Lauren M. Sunga" },
  { name: "Sophia Nicole D. Fernandez" }
];
const speakers = { joker: "Joker", queen: "Queen", skull: "Skull" };
const typingTones = {
  joker: { wave: "triangle", startHz: 495, endHz: 320, level: .045 },
  queen: { wave: "triangle", startHz: 775, endHz: 555, level: .039 },
  skull: { wave: "sawtooth", startHz: 560, endHz: 350, level: .025 }
};
const sceneData = [
  { chapterIntro: 1, title: "Genetic Mutation" },
  { speaker: "skull", line: "So DNA is like an instruction manual for your cells, right? What happens if there’s a typo?" },
  {
    speaker: "queen", line: "Let’s start with what those instructions look like. DNA uses four bases, A, T, C and G. The order of those letters carries the information.",
    visual: "A T C G", highlights: [[0, "bases, A"], [1, "A, T"], [2, "T, C"], [3, "and G"]], diagramLabel: "The DNA alphabet"
  },
  {
    speaker: "joker", line: "Those bases come in pairs. Picture DNA as a twisted ladder. Each rung is a pair, with A matching T and C matching G.",
    pairs: [["A T", "A matching T"], ["C G", "C matching G"]], diagramLabel: "Base pairs"
  },
  { speaker: "skull", line: "Okay, I can picture the ladder. Where does a gene fit? Is it one rung or a whole section?" },
  {
    speaker: "queen", line: "A whole section. A gene is a stretch of DNA. Some genes help your cells make hemoglobin, the protein that carries oxygen in your blood.",
    visual: "A C T G T A", highlights: [[1, "a stretch of DNA"], [2, "a stretch of DNA"], [3, "a stretch of DNA"]], diagramLabel: "A stretch of DNA"
  },
  {
    speaker: "joker", line: "Now for that typo. Compare these two sequences. In the second spot, a C replaced a T. If that change sticks in the DNA, it’s a mutation.",
    rows: [["Original", "A T G C"], ["Changed", "A C G C", 1, "a C replaced a T"]], diagramLabel: "Before and after"
  },
  { chapterIntro: 2, title: "How Mutations Form" },
  { speaker: "skull", line: "So how did a C end up where the T was? Did the cell make a copying mistake?" },
  { speaker: "queen", line: "It can happen that way. Before a cell divides, it copies its DNA. Try ‘Show copying error’ and watch the second letter.", demo: true, diagramLabel: "Copying DNA" },
  { speaker: "joker", line: "The cell can still fix that mistake. If the error escapes repair and gets copied again, the new cells can inherit the change." },
  { speaker: "skull", line: "Got it. Can something from outside the cell cause a mutation too?" },
  {
    speaker: "queen", line: "Yes. UV light from the sun, other radiation, and certain chemicals can damage DNA. If the cell copies the damaged spot before fixing it, a mutation can result.",
    callout: [["DNA damage", "damage DNA"], ["Repair or mutation", "a mutation can result"]]
  },
  {
    speaker: "joker", line: "That example where C replaced T is called a substitution. There are other ways the sequence can change. Adding a base is an insertion, and losing one is a deletion.",
    rows: [["Original", "A T G C"], ["Swap", "A C G C", 1, "a substitution"], ["Add", "A T T G C", 2, "an insertion"], ["Remove", "A − G C", 1, "a deletion"]],
    diagramLabel: "Three kinds of sequence change"
  },
  { speaker: "skull", line: "If any of those can change the instructions, does a mutation always cause a problem?" },
  {
    speaker: "queen", line: "Sometimes it causes a problem, sometimes it helps, and sometimes there’s no noticeable effect. It depends on what changed and the conditions the organism lives in.",
    tags: [["Harmful", "causes a problem"], ["Beneficial", "it helps"], ["Neutral", "no noticeable effect"]]
  },
  {
    speaker: "joker", line: "Remember hemoglobin? A single base change in the HBB gene can alter that protein. In sickle cell disease, the altered hemoglobin can make red blood cells stiff and curved.",
    callout: [["DNA change", "A single base change"], ["Protein change", "alter that protein"], ["Cell shape change", "stiff and curved"]]
  },
  { speaker: "skull", line: "Okay. A mutation is a lasting change in DNA, and what it does depends on what changed. Let’s try the energizer and see what stuck." }
];

const questions = [
  ["A pairs with T in DNA.", true, "A pairs with T, and C pairs with G."],
  ["A gene is a stretch of DNA.", true, "Many genes contain instructions for making proteins."],
  ["All mutations are harmful.", false, "A mutation can be harmful, neutral, or beneficial."],
  ["UV light can damage DNA.", true, "UV light from sunlight can damage DNA."],
  ["A deletion adds a base to DNA.", false, "A deletion removes a base. An insertion adds one."]
];

const get = (id) => document.getElementById(id);

// Cut-out letters: each char gets a deterministic style/tilt so it looks pasted on.
function ransom(element, text = element.textContent) {
  element.setAttribute("aria-label", text);
  element.innerHTML = Array.from(text, (char, i) => {
    if (char === " ") return '<i class="sp"></i>';
    const seed = (i * 7 + char.charCodeAt(0) * 3) % 6;
    const tilt = ((i * 37 + char.charCodeAt(0)) % 15) - 7;
    const lift = ((i * 13) % 5) - 2;
    return '<i aria-hidden="true" class="r' + seed + '" style="--r:' + tilt + 'deg;--y:' + lift * .02 + 'em;--i:' + i + '">' +
      (i % 3 === 0 ? char.toUpperCase() : char) + '</i>';
  }).join("");
}
document.querySelectorAll(".ransom").forEach(el => ransom(el));
const storyLetterStyles = [...document.querySelectorAll("#start-story .ransom i:not(.sp)")];
document.querySelectorAll("#press-start .ransom i:not(.sp)").forEach((letter, index) => {
  const sample = storyLetterStyles[index % storyLetterStyles.length];
  letter.className = sample.className;
  letter.style.setProperty("--r", sample.style.getPropertyValue("--r"));
  letter.style.setProperty("--y", sample.style.getPropertyValue("--y"));
  letter.textContent = sample.textContent === sample.textContent.toUpperCase()
    ? letter.textContent.toUpperCase() : letter.textContent.toLowerCase();
});
const presentation = get("presentation");
const screens = ["title", "menu", "credits", "story", "quiz"];
const menuButton = get("menu-button");
const toolbar = get("toolbar");
const backdropVideo = get("backdrop-video");
const motionToggle = get("motion-toggle");
const pressStart = get("press-start");
const modeButtons = [get("start-story"), get("start-quiz"), get("open-credits")];
const modeStripes = [...get("mode-wipe").children];
let currentModeButton = 0;
const story = get("story");
const scriptLine = get("script-line");
const typedLine = get("typed-line");
const speakerName = get("speaker-name");
const speakerPortraits = story.querySelectorAll(".speaker-portrait");
const visual = get("story-visual");
const chapterBack = get("chapter-back");
const chapterContinue = get("chapter-continue");
const next = get("next");
const quizTitle = get("quiz-title");
const answers = [get("true"), get("false")];
const feedback = get("feedback");
const quizNext = get("quiz-next");
const creditsList = get("credits-list");
let currentScene = 0;
let typingFrame = 0;
let typingAudio;
let typingVoice;
let diagramCues = [];
let questionIndex = 0;
let score = 0;
let selectedAnswer = null;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let backdropPaused = false;
const clickSound = new Audio("sounds/mixkit-mouse-click-close-1113.wav");
const hoverSound = new Audio("sounds/47313572-ui-sounds-pack-3-15-359713.mp3");

function replaySound(sound) {
  sound.currentTime = 0;
  sound.play().catch(() => {});
}

function startTypingAudio(speaker) {
  if (!window.AudioContext) return;
  try {
    typingAudio ??= new AudioContext();
  } catch {
    return;
  }
  if (typingAudio.state !== "running") typingAudio.resume().catch(() => {});

  const tone = typingTones[speaker];
  const oscillator = typingAudio.createOscillator();
  const gain = typingAudio.createGain();
  oscillator.type = tone.wave;
  gain.gain.value = 0;
  oscillator.connect(gain).connect(typingAudio.destination);
  oscillator.start();
  typingVoice = { oscillator, gain, tone };
}

function playTypingBlip() {
  if (!typingVoice || typingAudio.state !== "running") return;
  const { oscillator, gain, tone } = typingVoice;
  const time = typingAudio.currentTime;
  oscillator.frequency.setValueAtTime(tone.startHz, time);
  oscillator.frequency.exponentialRampToValueAtTime(tone.endHz, time + .026);
  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(tone.level, time + .003);
  gain.gain.linearRampToValueAtTime(0, time + .026);
}

function reveal(element, offset, delay = 0, duration = 360) {
  if (reducedMotion.matches) return;
  element.getAnimations().forEach(animation => animation.cancel());
  element.animate([
    { opacity: 0, translate: offset },
    { opacity: 1, translate: "none" }
  ], { duration, delay, fill: "backwards", easing: "cubic-bezier(.22,1,.36,1)" });
}

function syncBackdrop() {
  // the 3D station is the backdrop on title/menu/config, so the rain loop rests there
  const stillBackdrop = reducedMotion.matches || ["credits", "title", "menu"].includes(presentation.dataset.mode) || Boolean(backdropVideo.error);
  motionToggle.hidden = stillBackdrop;
  toolbar.hidden = menuButton.hidden && motionToggle.hidden;
  backdropVideo.hidden = stillBackdrop;
  if (!backdropPaused && !stillBackdrop) {
    backdropVideo.play().catch(() => {});
  } else {
    backdropVideo.pause();
  }
}

function showMode(mode) {
  const from = presentation.dataset.mode;
  if (from === "story" && mode !== "story") {
    stopTyping();
    delete story.dataset.speaker;
  }
  presentation.dataset.mode = mode;
  for (const screen of screens) get(screen).hidden = screen !== mode;
  menuButton.hidden = mode === "title" || mode === "menu";
  syncBackdrop();
  if (mode === "story") renderStory();
  else if (mode === "quiz") renderQuiz();
  else if (mode === "credits") {
    focusTitle(get("credits-title"));
  } else if (mode === "menu") {
    modeButtons[0].querySelector("small").textContent = currentScene ? "Resume the presentation" : "The two-chapter presentation";
    modeButtons[1].querySelector("small").textContent = questionIndex === questions.length ? "View your score" :
      questionIndex > 0 || selectedAnswer !== null ? "Resume True or False" : "True or False";
    selectModeButton(currentModeButton, true);
    focusTitle(get("menu-title"));
  }
  if (from !== mode && from !== "title" && !reducedMotion.matches) {
    modeStripes.forEach((stripe, index) => {
      stripe.getAnimations().forEach(animation => animation.cancel());
      stripe.animate([
        { transform: "translateX(135vw) skewX(-25deg)" },
        { transform: "translateX(-135vw) skewX(-25deg)" }
      ], { duration: 500, delay: index * 42, easing: "cubic-bezier(.57,.05,.33,1)" });
    });
  }
}

function openMainMenu() {
  if (presentation.dataset.mode !== "title") return;
  const music = get("background-music");
  music.volume = .25;
  music.play().catch(() => {});
  showMode("menu");
}

function focusTitle(heading) {
  window.scrollTo(0, 0);
  presentation.scrollTop = 0;
  heading.focus({ preventScroll: true });
}

function cueAttribute(cue) {
  return cue ? ' data-cue="' + cue.replaceAll("&", "&amp;").replaceAll('"', "&quot;") + '"' : "";
}

function bases(sequence, highlights = [], isPair = false) {
  const letters = sequence.split(" ");
  const tiles = letters.map((letter, index) => {
    const cue = highlights.find(([position]) => position === index)?.[1];
    const className = letter === "−" ? "base base-gap" : "base";
    return '<span aria-hidden="true" class="' + className + '"' + cueAttribute(cue) + '>' + letter + '</span>';
  }).join("");
  const label = isPair ? letters.join(" pairs with ") : letters.map(letter => letter === "−" ? "removed base" : letter).join(", ");
  return '<span class="bases' + (isPair ? ' base-pair' : '') + '" role="img" aria-label="' + label + '">' + tiles + '</span>';
}

function rowsMarkup(rows) {
  return rows.map(([label, sequence, index, cue]) =>
    '<div class="dna-row"><span>' + label + '</span>' + bases(sequence, [[index, cue]]) + '</div>'
  ).join("");
}

for (const [index, { name, character }] of team.entries()) {
  const credit = document.createElement("li");
  credit.style.setProperty("--i", index);
  credit.tabIndex = -1; // reachable with the arrow keys
  const number = document.createElement("b");
  number.setAttribute("aria-hidden", "true");
  number.textContent = String(index + 1).padStart(2, "0");
  const description = document.createElement("span");
  description.textContent = name;
  credit.append(number, description);
  if (character) {
    credit.dataset.character = character;
    const roleLabel = document.createElement("small");
    roleLabel.textContent = speakers[character];
    description.append(roleLabel);
  }
  creditsList.append(credit);
}
motionToggle.addEventListener("click", () => {
  backdropPaused = !backdropPaused;
  motionToggle.setAttribute("aria-pressed", backdropPaused);
  motionToggle.textContent = backdropPaused ? "Resume backdrop" : "Pause backdrop";
  syncBackdrop();
});
reducedMotion.addEventListener("change", () => {
  syncBackdrop();
  if (reducedMotion.matches && typingFrame) finishTyping();
});
backdropVideo.addEventListener("error", syncBackdrop);
syncBackdrop();

function stopTyping() {
  cancelAnimationFrame(typingFrame);
  typingFrame = 0;
  if (typingVoice) {
    typingVoice.gain.disconnect();
    typingVoice.oscillator.stop();
    typingVoice = undefined;
  }
}

function finishTyping() {
  stopTyping();
  typedLine.textContent = scriptLine.textContent;
  lightCues(scriptLine.textContent.length);
  next.setAttribute("data-ready", "");
  next.textContent = currentScene === sceneData.length - 1 ? "Play energizer" : "Continue";
}

function lightCues(visibleLength) {
  for (const { element, end } of diagramCues) {
    if (visibleLength >= end) element.classList.add("is-highlighted");
  }
}

function typeLine(line, speaker) {
  scriptLine.textContent = line;
  diagramCues = Array.from(visual.querySelectorAll("[data-cue]"), element => {
    const phrase = element.dataset.cue;
    const start = line.indexOf(phrase);
    return { element, end: start === -1 ? line.length : start + phrase.length };
  });
  if (reducedMotion.matches) {
    finishTyping();
    return;
  }

  typedLine.textContent = "";
  next.textContent = "Continue";
  next.removeAttribute("data-ready");
  startTypingAudio(speaker);
  const characters = Array.from(line);
  let count = 0;
  let nextCharacterAt = performance.now();
  let nextBlipAt = nextCharacterAt;
  function update(time) {
    const previousCount = count;
    while (count < characters.length && time >= nextCharacterAt) {
      const character = characters[count++];
      nextCharacterAt += 17;
      if (characters[count] === " ") {
        if (character === ",") nextCharacterAt += 72;
        if (".!?".includes(character)) nextCharacterAt += 150;
      }
    }
    if (count >= characters.length) {
      finishTyping();
      return;
    }
    if (count !== previousCount) {
      const visible = characters.slice(0, count).join("");
      typedLine.textContent = visible;
      lightCues(visible.length);
      if (time >= nextBlipAt && /[a-z0-9]/i.test(characters.slice(previousCount, count).join(""))) {
        playTypingBlip();
        nextBlipAt = time + 62;
      }
    }
    typingFrame = requestAnimationFrame(update);
  }
  typingFrame = requestAnimationFrame(update);
}

function renderStory() {
  stopTyping();
  diagramCues = [];
  const item = sceneData[currentScene];
  const chapterIntro = Boolean(item.chapterIntro);
  get("chapter-intro").hidden = !chapterIntro;
  get("story-layout").hidden = chapterIntro;
  story.toggleAttribute("data-chapter-intro", chapterIntro);
  story.setAttribute("aria-labelledby", chapterIntro ? "chapter-title" : "speaker-name");
  if (chapterIntro) {
    delete story.dataset.speaker;
    get("chapter-number").textContent = "Chapter " + item.chapterIntro;
    ransom(get("chapter-title"), item.title);
    chapterBack.hidden = currentScene === 0;
    focusTitle(get("chapter-title"));
    reveal(get("chapter-intro").firstElementChild, "32px 0");
    return;
  }

  const speakerChanged = story.dataset.speaker !== item.speaker;
  const speakerPortrait = get(item.speaker + "-portrait");
  if (speakerChanged) {
    story.dataset.speaker = item.speaker;
    ransom(speakerName, speakers[item.speaker]);
    for (const portrait of speakerPortraits) {
      portrait.hidden = portrait !== speakerPortrait;
    }
  }
  let diagram = "";
  if (item.demo) {
    diagram = rowsMarkup([["Original", "A T G C"], ["Copy", "A T G C", 1, "the second letter"]]) +
      '<div class="copy-controls"><button class="control" id="copy-demo" type="button" aria-pressed="false">Show copying error</button>' +
      '<span id="copy-readout" class="demo-status" role="status">The letters match.</span></div>';
  } else if (item.rows) {
    diagram = rowsMarkup(item.rows);
  } else if (item.pairs) {
    diagram = '<div class="base-pairs">' + item.pairs.map(([pair, cue]) => bases(pair, [[0, cue], [1, cue]], true)).join("") + '</div>';
  } else if (item.visual) {
    diagram = bases(item.visual, item.highlights);
  } else if (item.callout) {
    diagram = '<div class="callout">' + item.callout.map(([label, cue]) =>
      '<span' + cueAttribute(cue) + '>' + label + '</span>'
    ).join('<span class="callout-arrow" aria-hidden="true">→</span>') + '</div>';
  } else if (item.tags) {
    diagram = '<ul class="effect-list">' + item.tags.map(([label, cue]) =>
      '<li' + cueAttribute(cue) + '>' + label + '</li>'
    ).join("") + '</ul>';
  }
  const isSequence = Boolean(item.rows || item.demo);
  visual.classList.toggle("sequence-comparison", item.rows?.length === 2);
  visual.classList.toggle("docked-visual", isSequence || Boolean(item.pairs));
  visual.classList.toggle("ladder-visual", Boolean(item.pairs));
  visual.classList.toggle("sequence-visual", isSequence);
  visual.innerHTML = (item.diagramLabel ? '<h3 class="diagram-label">' + item.diagramLabel + '</h3>' : "") + diagram;
  visual.hidden = !diagram;
  get("conversation-stage").classList.toggle("has-visual", Boolean(diagram));
  if (item.demo) {
    let copyingErrorShown = false;
    const copyButton = get("copy-demo");
    const copy = visual.querySelectorAll(".bases")[1];
    const copiedBase = copy.children[1];
    const updateCopy = () => {
      copyButton.setAttribute("aria-pressed", copyingErrorShown);
      copyButton.textContent = copyingErrorShown ? "Reset the copy" : "Show copying error";
      copiedBase.textContent = copyingErrorShown ? "C" : "T";
      copiedBase.classList.toggle("changed", copyingErrorShown);
      copy.setAttribute("aria-label", copyingErrorShown ? "A, C, G, C" : "A, T, G, C");
      get("copy-readout").textContent = copyingErrorShown ? "C replaced T in the copy." : "The letters match.";
    };
    copyButton.addEventListener("click", () => {
      copyingErrorShown = !copyingErrorShown;
      updateCopy();
    });
  }
  focusTitle(speakerName);
  if (speakerChanged) {
    const offset = item.speaker === "joker" ? "20px 0" : "-20px 0";
    reveal(speakerPortrait, offset, 0, 210);
    reveal(speakerName, offset, 0, 210);
  }
  typeLine(item.line, item.speaker);
}

function moveStory(direction) {
  if (direction === 1 && typingFrame) {
    finishTyping();
    return;
  }
  if (currentScene + direction === sceneData.length) {
    currentScene = 0;
    startQuiz();
  } else if (currentScene + direction >= 0) {
    currentScene += direction;
    renderStory();
  }
}

function renderQuiz(moveFocus = true) {
  const question = questions[questionIndex];
  const finished = !question;
  const answered = !finished && selectedAnswer !== null;
  get("quiz-count").textContent = finished ? "Energizer complete" : "True or False / " + (questionIndex + 1) + " of " + questions.length;
  quizTitle.textContent = finished ? score + " out of " + questions.length : question[0];
  get("quiz-instruction").textContent = finished ? "Questions answered correctly." : "Vote as a class, then choose an answer.";
  get("answers").hidden = finished;
  feedback.hidden = finished;
  delete feedback.dataset.outcome;
  get("feedback-result").textContent = "";
  get("feedback-explanation").textContent = "";
  quizNext.hidden = !finished && !answered;
  quizNext.textContent = finished ? "Play again" : questionIndex === questions.length - 1 ? "See score" : "Next question";
  selectAnswer(answered || finished ? -1 : 0);
  if (question) {
    for (const [index, value] of [true, false].entries()) {
      const button = answers[index];
      button.disabled = answered;
      delete button.dataset.result;
      if (answered && (value === question[1] || value === selectedAnswer)) {
        button.dataset.result = value === question[1] ? "correct" : "incorrect";
      }
    }
    if (answered) {
      const correct = selectedAnswer === question[1];
      feedback.dataset.outcome = correct ? "correct" : "incorrect";
      get("feedback-result").textContent = correct ? "Correct" : "Incorrect · The answer is " + (question[1] ? "True" : "False");
      get("feedback-explanation").textContent = question[2];
    }
  }
  if (moveFocus) {
    focusTitle(quizTitle);
    reveal(quizTitle, "16px 0");
  }
}

// Highlighted answer for keyboard play (-1 = none), same idea as the menu's data-current.
let currentAnswer = -1;
function selectAnswer(index) {
  currentAnswer = index;
  answers.forEach((button, position) => button.toggleAttribute("data-current", index === position));
}

function startQuiz() {
  questionIndex = 0;
  score = 0;
  selectedAnswer = null;
  showMode("quiz");
}

function answerQuiz(value) {
  const question = questions[questionIndex];
  if (!question || selectedAnswer !== null) return;
  selectedAnswer = value;
  if (value === question[1]) score++;
  renderQuiz(false);
  quizNext.focus();
}

presentation.addEventListener("click", (event) => {
  const button = event.target.closest("button:enabled");
  if (!button) return;
  hoverSound.pause();
  if (button !== pressStart) replaySound(clickSound);
}, { capture: true });
// Keyboard moves get the same hover sound as the mouse.
let keyboardMove = false;
document.addEventListener("keydown", () => { keyboardMove = true; }, { capture: true });
document.addEventListener("pointerdown", () => { keyboardMove = false; }, { capture: true });
presentation.addEventListener("focusin", (event) => {
  if (keyboardMove && event.target !== pressStart && event.target.closest("button:enabled, #credits-list li")) replaySound(hoverSound);
});
presentation.addEventListener("pointerover", (event) => {
  const button = event.target.closest("button:enabled");
  if (event.pointerType !== "touch" && button && button !== pressStart && !button.contains(event.relatedTarget)) {
    replaySound(hoverSound);
  }
});

pressStart.addEventListener("click", openMainMenu);
get("start-story").addEventListener("click", () => showMode("story"));
get("start-quiz").addEventListener("click", () => showMode("quiz"));
get("open-credits").addEventListener("click", () => showMode("credits"));
function selectModeButton(index, force = false) {
  if (index === currentModeButton && !force) return;
  currentModeButton = index;
  modeButtons.forEach((button, position) => button.toggleAttribute("data-current", index === position));
  const number = get("menu-number");
  number.textContent = String(index + 1).padStart(2, "0");
  number.style.animation = "none";
  void number.offsetWidth; // restart the stamp animation
  number.style.animation = "";
  ransom(get("menu-command"), modeButtons[index].querySelector("strong").getAttribute("aria-label"));
  get("menu-hint").textContent = modeButtons[index].querySelector("small").textContent;
}
selectModeButton(0, true);

// Menu: parallax layers + letters that dodge the cursor + star sparks on hover.
const menuScreen = get("menu");
const dodgeRadius = 90;
const dodgePush = 16;
menuScreen.addEventListener("pointermove", (event) => {
  if (reducedMotion.matches || event.pointerType === "touch") return;
  menuScreen.style.setProperty("--mx", (event.clientX / innerWidth - .5).toFixed(3));
  menuScreen.style.setProperty("--my", (event.clientY / innerHeight - .5).toFixed(3));
  for (const letter of menuScreen.querySelectorAll(".mode-button .ransom i, .title-block .ransom i")) {
    const px = +letter.dataset.px || 0, py = +letter.dataset.py || 0;
    const box = letter.getBoundingClientRect();
    // measure from the letter's resting spot, not its pushed one, so it doesn't jitter
    const dx = box.left + box.width / 2 - px - event.clientX;
    const dy = box.top + box.height / 2 - py - event.clientY;
    const distance = Math.hypot(dx, dy);
    const force = distance < dodgeRadius ? (1 - distance / dodgeRadius) * dodgePush : 0;
    const nx = force ? dx / (distance || 1) * force : 0;
    const ny = force ? dy / (distance || 1) * force : 0;
    if (nx === px && ny === py) continue;
    letter.dataset.px = nx;
    letter.dataset.py = ny;
    letter.style.setProperty("--px", nx.toFixed(1));
    letter.style.setProperty("--py", ny.toFixed(1));
  }
});
menuScreen.addEventListener("pointerleave", () => {
  for (const letter of menuScreen.querySelectorAll(".ransom i[data-px]")) {
    letter.style.removeProperty("--px");
    letter.style.removeProperty("--py");
    delete letter.dataset.px;
    delete letter.dataset.py;
  }
  menuScreen.style.removeProperty("--mx");
  menuScreen.style.removeProperty("--my");
});
function throwSparks(x, y, host = menuScreen) {
  if (reducedMotion.matches) return;
  const origin = host.getBoundingClientRect();
  for (let n = 0; n < 7; n++) {
    const spark = document.createElement("span");
    spark.className = "menu-spark";
    spark.style.left = x - origin.left + "px";
    spark.style.top = y - origin.top + "px";
    spark.style.setProperty("--c", ["#fffaf2", "#e8001e", "#3ff2ff"][n % 3]);
    host.append(spark);
    const angle = (n / 7) * Math.PI * 2 + Math.random() * .6;
    const reach = 50 + Math.random() * 45;
    spark.animate([
      { transform: "translate(0, 0) scale(.4) rotate(0deg)", opacity: 1 },
      { transform: `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach}px) scale(1) rotate(${180 + n * 40}deg)`, opacity: 0 }
    ], { duration: 520 + Math.random() * 200, easing: "cubic-bezier(.2,.8,.3,1)" }).finished.then(() => spark.remove());
  }
}
modeButtons.forEach(button => button.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "touch") throwSparks(event.clientX, event.clientY);
}));
for (const button of [get("next"), get("previous"), chapterContinue, chapterBack]) button.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "touch") throwSparks(event.clientX, event.clientY, story);
});
modeButtons.forEach((button, index) => {
  button.addEventListener("focus", () => selectModeButton(index));
  button.addEventListener("click", () => selectModeButton(index));
  button.addEventListener("pointerenter", () => selectModeButton(index));
});
menuButton.addEventListener("click", () => showMode("menu"));
chapterBack.addEventListener("click", () => moveStory(-1));
chapterContinue.addEventListener("click", () => moveStory(1));
get("previous").addEventListener("click", () => moveStory(-1));
next.addEventListener("click", () => moveStory(1));
answers.forEach((button, index) => {
  button.addEventListener("click", () => answerQuiz(index === 0));
  button.addEventListener("focus", () => { if (!button.disabled) selectAnswer(index); });
  button.addEventListener("pointerenter", () => { if (!button.disabled) selectAnswer(index); });
});
quizNext.addEventListener("click", () => {
  if (questionIndex === questions.length) startQuiz();
  else {
    questionIndex++;
    selectedAnswer = null;
    renderQuiz();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key.toLowerCase();
  if (event.repeat && ["enter", " ", "arrowleft", "arrowright", "t", "f"].includes(key)) {
    event.preventDefault();
    return;
  }
  if (presentation.dataset.mode === "title") {
    const startKey = key.length === 1 || key === "enter" || key.startsWith("arrow");
    if (event.repeat || !startKey) return;
    if ((key === "enter" || key === " ") && event.target.closest?.("button")) return;
    event.preventDefault();
    pressStart.click();
    return;
  }
  if (presentation.dataset.mode === "menu") {
    const onToggle = document.activeElement === motionToggle;
    if (key === "arrowright" && !onToggle && !motionToggle.hidden) {
      event.preventDefault();
      motionToggle.focus(); // over to the Pause button in the top right
    } else if (onToggle && ["arrowleft", "arrowdown", "arrowup"].includes(key)) {
      event.preventDefault();
      modeButtons[currentModeButton].focus(); // back into the list where we left it
    } else if (key === "arrowup" || key === "arrowdown") {
      event.preventDefault();
      const nextIndex = (currentModeButton + modeButtons.length + (key === "arrowup" ? -1 : 1)) % modeButtons.length;
      modeButtons[nextIndex].focus();
    } else if (key === "enter" && !event.target.closest?.("button")) {
      event.preventDefault();
      modeButtons[currentModeButton].click();
    }
    return;
  }
  if (key === "escape") {
    menuButton.click();
    return;
  }
  if (presentation.dataset.mode === "story" && ["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
    // Focus rows: top bar (Menu, Pause) / diagram button (if any) / Back + Continue.
    const atChapter = Boolean(sceneData[currentScene].chapterIntro);
    const toolbarRow = [menuButton, motionToggle].filter(button => !button.hidden);
    const demo = get("copy-demo");
    const demoRow = !atChapter && demo && !visual.hidden ? [demo] : [];
    const actionRow = atChapter ? [chapterBack, chapterContinue].filter(button => !button.hidden) : [get("previous"), next];
    const rows = [toolbarRow, demoRow, actionRow].filter(row => row.length);
    const active = document.activeElement;
    if (key === "arrowup" || key === "arrowdown") {
      event.preventDefault();
      let row = rows.findIndex(r => r.includes(active));
      if (row === -1) row = rows.length - 1; // focus on the heading counts as the bottom row
      row = Math.min(Math.max(row + (key === "arrowup" ? -1 : 1), 0), rows.length - 1);
      const target = rows[row] === actionRow ? actionRow[actionRow.length - 1] : rows[row][0];
      target.focus();
      return;
    }
    if (toolbarRow.includes(active)) { // left/right inside the top bar
      event.preventDefault();
      const index = toolbarRow.indexOf(active) + (key === "arrowleft" ? -1 : 1);
      toolbarRow[Math.min(Math.max(index, 0), toolbarRow.length - 1)].focus();
      return;
    }
  }
  if (presentation.dataset.mode === "story" && (["arrowleft", "arrowright"].includes(key) || (["enter", " "].includes(key) && !event.target.closest?.("button")))) {
    event.preventDefault();
    const atChapter = Boolean(sceneData[currentScene].chapterIntro);
    if (key === "arrowleft") {
      if (currentScene > 0) (atChapter ? chapterBack : get("previous")).click();
    } else (atChapter ? chapterContinue : next).click();
  }
  if (presentation.dataset.mode === "quiz" && ["t", "f"].includes(key)) {
    event.preventDefault();
    if (questionIndex < questions.length) answers[key === "t" ? 0 : 1].click();
  }
  if (presentation.dataset.mode === "credits" && ["arrowleft", "arrowright", "arrowup", "arrowdown"].includes(key)) {
    event.preventDefault(); // arrows move between cards, they never scroll the page
    const cards = [...creditsList.children];
    const columns = getComputedStyle(creditsList).gridTemplateColumns.split(" ").length;
    const index = cards.indexOf(document.activeElement);
    let target;
    if (document.activeElement === menuButton) target = key === "arrowdown" ? cards[0] : menuButton;
    else if (index === -1) target = key === "arrowup" ? menuButton : cards[0];
    else if (key === "arrowup") target = index - columns < 0 ? menuButton : cards[index - columns];
    else if (key === "arrowdown") target = cards[index + columns] ?? cards[index];
    else if (key === "arrowleft") target = cards[index - 1] ?? cards[index];
    else target = cards[index + 1] ?? cards[index];
    target.focus({ preventScroll: true });
    return;
  }
  if (presentation.dataset.mode === "quiz") {
    const onButton = event.target.closest?.("button");
    if (["arrowleft", "arrowright", "arrowup", "arrowdown"].includes(key)) {
      event.preventDefault();
      // Focus grid: top bar (Menu, Pause) / answers / next button.
      const rows = [
        [menuButton, motionToggle].filter(button => !button.hidden),
        answers.filter(button => !button.disabled),
        quizNext.hidden ? [] : [quizNext]
      ].filter(row => row.length);
      let row = rows.findIndex(r => r.includes(document.activeElement));
      let col = row === -1 ? 0 : rows[row].indexOf(document.activeElement);
      if (row === -1) { // focus is on the title: act as if the highlighted answer (or next button) had focus
        row = Math.max(rows.findIndex(r => r.includes(answers[0]) || r.includes(quizNext)), 0);
        col = Math.max(currentAnswer, 0);
      }
      if (key === "arrowup") row = Math.max(row - 1, 0);
      else if (key === "arrowdown") row = Math.min(row + 1, rows.length - 1);
      else if (key === "arrowleft") col -= 1;
      else if (rows[row][0] === quizNext) { quizNext.click(); return; }
      else col += 1;
      const target = rows[row][Math.min(Math.max(col, 0), rows[row].length - 1)];
      target.focus();
      selectAnswer(answers.indexOf(target));
    } else if (key === "enter" && !onButton) {
      event.preventDefault();
      if (currentAnswer !== -1) answers[currentAnswer].click();
      else if (!quizNext.hidden) quizNext.click();
    }
  }
});
