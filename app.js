const seedParticipants = [
  {
    id: "jordan",
    name: "Jordan",
    talk: "music documentaries, hackathon demos, neighborhood food",
    learn: "telling better stories on camera",
    help: "pitch practice, JavaScript prototypes, making ideas feel clear",
    ask: "the song that got me through a hard year",
    energy: "curious",
    group: "one-on-one",
    sample: true,
  },
  {
    id: "maya",
    name: "Maya",
    talk: "film photography, neighborhood walks, music documentaries",
    learn: "how to tell better stories on camera",
    help: "editing short videos and finding a strong visual angle",
    ask: "the mixtape my dad gave me",
    energy: "curious",
    group: "one-on-one",
    sample: true,
  },
  {
    id: "noah",
    name: "Noah",
    talk: "public transit, maps, tiny urban design details",
    learn: "how to make strangers feel welcome at events",
    help: "data visualization and turning messy notes into diagrams",
    ask: "why bus routes reveal how a city thinks",
    energy: "practical",
    group: "small-group",
    sample: true,
  },
  {
    id: "lina",
    name: "Lina",
    talk: "coffee rituals, family recipes, building community spaces",
    learn: "React animations that feel calm instead of flashy",
    help: "planning cozy gatherings and writing kind feedback",
    ask: "the first meal I cooked for someone else",
    energy: "deep",
    group: "one-on-one",
    sample: true,
  },
  {
    id: "sam",
    name: "Sam",
    talk: "indie games, climate tech, weird hardware prototypes",
    learn: "pitching without sounding rehearsed",
    help: "rapid prototyping, debugging JavaScript, hackathon demos",
    ask: "the tiny game I keep remaking every year",
    energy: "playful",
    group: "small-group",
    sample: true,
  },
];

const stopWords = new Set([
  "a",
  "about",
  "and",
  "at",
  "better",
  "can",
  "for",
  "how",
  "i",
  "im",
  "in",
  "instead",
  "into",
  "make",
  "my",
  "of",
  "on",
  "or",
  "the",
  "this",
  "to",
  "with",
]);

const state = {
  participants: [],
  selectedId: null,
  match: null,
};

const els = {
  form: document.querySelector("#profileForm"),
  participantCount: document.querySelector("#participantCount"),
  participantList: document.querySelector("#participantList"),
  matchCard: document.querySelector("#matchCard"),
  demoButton: document.querySelector("#demoButton"),
  resetButton: document.querySelector("#resetButton"),
  copyRoomButton: document.querySelector("#copyRoomButton"),
  canvas: document.querySelector("#connectionCanvas"),
  toast: document.querySelector("#toast"),
  nameInput: document.querySelector("#nameInput"),
  talkInput: document.querySelector("#talkInput"),
  learnInput: document.querySelector("#learnInput"),
  helpInput: document.querySelector("#helpInput"),
  askInput: document.querySelector("#askInput"),
  energyInput: document.querySelector("#energyInput"),
  groupInput: document.querySelector("#groupInput"),
};

function normalizeText(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokensFor(...values) {
  const tokens = new Set();
  values
    .join(" ")
    .split(/[\s,;]+/)
    .map((token) => normalizeText(token))
    .filter((token) => token.length > 2 && !stopWords.has(token))
    .forEach((token) => tokens.add(token));
  return tokens;
}

function intersection(left, right) {
  return [...left].filter((token) => right.has(token));
}

function scorePair(person, candidate) {
  const personSocial = tokensFor(person.talk, person.ask);
  const candidateSocial = tokensFor(candidate.talk, candidate.ask);
  const personLearn = tokensFor(person.learn);
  const candidateLearn = tokensFor(candidate.learn);
  const personHelp = tokensFor(person.help);
  const candidateHelp = tokensFor(candidate.help);

  const common = intersection(personSocial, candidateSocial);
  const personCanLearn = intersection(personLearn, candidateHelp);
  const candidateCanLearn = intersection(candidateLearn, personHelp);
  const sharedEnergy = person.energy === candidate.energy ? 1 : 0;
  const groupFit = person.group === candidate.group ? 1 : 0;

  const score =
    common.length * 10 +
    personCanLearn.length * 13 +
    candidateCanLearn.length * 13 +
    sharedEnergy * 7 +
    groupFit * 4;

  return {
    person,
    candidate,
    score,
    common,
    personCanLearn,
    candidateCanLearn,
    sharedEnergy,
    groupFit,
  };
}

function bestMatchFor(person, participants) {
  const candidates = participants.filter((item) => item.id !== person.id);
  if (!candidates.length) return null;
  return candidates
    .map((candidate) => scorePair(person, candidate))
    .sort((a, b) => b.score - a.score)[0];
}

function showFeaturedMatch(person = state.participants[0]) {
  if (!person) return;
  state.selectedId = person.id;
  state.match = bestMatchFor(person, state.participants);
}

function makeId(name) {
  const slug = normalizeText(name).replace(/\s+/g, "-") || "guest";
  return `${slug}-${Date.now().toString(36)}`;
}

function firstUsefulPhrase(values) {
  const text = values.find((value) => value && value.trim().length > 0) || "";
  return text.split(",")[0].trim();
}

function buildReason(match) {
  const { person, candidate, common, personCanLearn, candidateCanLearn, sharedEnergy } = match;

  if (personCanLearn.length) {
    return `${candidate.name} can help with ${firstUsefulPhrase([candidate.help])}, which lines up with what ${person.name} wants to learn.`;
  }

  if (candidateCanLearn.length) {
    return `${person.name} can help with ${firstUsefulPhrase([person.help])}, which connects to something ${candidate.name} is learning.`;
  }

  if (common.length) {
    return `You both circle around ${common.slice(0, 2).join(" and ")}, but from different angles.`;
  }

  if (sharedEnergy) {
    return `You both picked a ${person.energy} conversation style, which is enough to make the first few minutes feel natural.`;
  }

  return `${person.name} and ${candidate.name} have different edges, which is often where the best conversation starts.`;
}

function buildQuestion(match) {
  const { person, candidate, common, personCanLearn, candidateCanLearn } = match;
  const candidateTopic = firstUsefulPhrase([candidate.ask, candidate.talk]);
  const personTopic = firstUsefulPhrase([person.ask, person.talk]);

  if (personCanLearn.length) {
    return `${candidate.name}, what is the smallest tip you would give ${person.name} about ${personCanLearn[0]}?`;
  }

  if (candidateCanLearn.length) {
    return `${person.name}, what helped you get good enough at ${candidateCanLearn[0]} to help someone else?`;
  }

  if (common.length) {
    return `What is a moment that changed how you think about ${common[0]}?`;
  }

  return `${candidate.name}, what story sits behind "${candidateTopic || personTopic}"?`;
}

function buildCommonThread(match) {
  const { person, candidate, common, personCanLearn, candidateCanLearn } = match;
  const learning = [...personCanLearn, ...candidateCanLearn];
  if (learning.length) return `A learning loop around ${learning.slice(0, 2).join(" and ")}.`;
  if (common.length) return `Shared curiosity about ${common.slice(0, 3).join(", ")}.`;
  return `${person.energy} meets ${candidate.energy}: two different routes into the same room.`;
}

function saveParticipants() {
  localStorage.setItem("common-ground-participants", JSON.stringify(state.participants));
}

function loadParticipants() {
  const params = new URLSearchParams(window.location.search);
  const room = params.get("room");
  if (room) {
    try {
      const decoded = decodeRoom(room);
      if (Array.isArray(decoded) && decoded.length) return sanitizeParticipants(decoded);
    } catch {
      showToast("That room link was not readable, so the demo room loaded instead.");
    }
  }

  try {
    const stored = JSON.parse(localStorage.getItem("common-ground-participants") || "[]");
    if (Array.isArray(stored) && stored.length) return sanitizeParticipants(stored);
  } catch {
    localStorage.removeItem("common-ground-participants");
  }

  return seedParticipants;
}

function sanitizeParticipants(participants) {
  return participants.slice(0, 32).map((item, index) => ({
    id: String(item.id || `person-${index}`),
    name: String(item.name || "Guest").slice(0, 36),
    talk: String(item.talk || "").slice(0, 90),
    learn: String(item.learn || "").slice(0, 90),
    help: String(item.help || "").slice(0, 90),
    ask: String(item.ask || "").slice(0, 90),
    energy: ["curious", "practical", "playful", "deep"].includes(item.energy) ? item.energy : "curious",
    group: ["one-on-one", "small-group"].includes(item.group) ? item.group : "one-on-one",
    sample: Boolean(item.sample),
  }));
}

function runDemo() {
  const demoPerson = {
    ...seedParticipants.find((person) => person.id === "jordan"),
    id: makeId("Jordan"),
    sample: false,
  };

  state.participants = [
    demoPerson,
    ...seedParticipants
      .filter((person) => person.id !== "jordan")
      .map((person) => ({ ...person })),
  ];
  state.selectedId = demoPerson.id;
  state.match = bestMatchFor(demoPerson, state.participants);
  saveParticipants();
  render();
  showToast("Demo match created for Jordan.");
  els.matchCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function handleSubmit(event) {
  event.preventDefault();
  const person = {
    id: makeId(els.nameInput.value),
    name: els.nameInput.value.trim(),
    talk: els.talkInput.value.trim(),
    learn: els.learnInput.value.trim(),
    help: els.helpInput.value.trim(),
    ask: els.askInput.value.trim(),
    energy: els.energyInput.value,
    group: els.groupInput.value,
    sample: false,
  };

  state.participants = [person, ...state.participants].slice(0, 32);
  state.selectedId = person.id;
  state.match = bestMatchFor(person, state.participants);
  saveParticipants();
  render();
  els.form.reset();

  if (!state.match) {
    showToast("You are first in the room. Add another person or run the demo.");
    return;
  }

  showToast(`Matched ${person.name} with ${state.match.candidate.name}.`);
  els.matchCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function resetRoom() {
  state.participants = seedParticipants.map((person) => ({ ...person }));
  showFeaturedMatch();
  saveParticipants();
  render();
  showToast("Room reset to demo people.");
}

async function copyRoomLink() {
  const room = encodeURIComponent(encodeRoom(state.participants));
  const url = `${window.location.origin}${window.location.pathname}?room=${room}`;

  try {
    await navigator.clipboard.writeText(url);
    showToast("Room link copied.");
  } catch {
    showToast("Copy failed. Select the address bar to share this room.");
  }
}

function encodeRoom(participants) {
  const bytes = new TextEncoder().encode(JSON.stringify(participants));
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

function decodeRoom(room) {
  const binary = atob(room);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function render() {
  els.participantCount.textContent = state.participants.length;
  renderRoster();
  renderMatchCard();
  drawMap();
}

function renderRoster() {
  els.participantList.innerHTML = state.participants
    .map((person) => {
      const tags = [
        person.energy,
        person.group === "one-on-one" ? "1:1" : "small group",
        person.sample ? "sample" : "live",
      ];
      return `
        <article class="person-card">
          <strong>${escapeHtml(person.name)}</strong>
          <p>${escapeHtml(firstUsefulPhrase([person.talk, person.ask])) || "Ready to meet someone."}</p>
          <div class="tag-row">
            ${tags.map((tag, index) => `<span class="tag ${index === 1 ? "alt" : ""}">${escapeHtml(tag)}</span>`).join("")}
          </div>
        </article>
      `;
    })
    .join("");
}

function renderMatchCard() {
  if (!state.match) {
    els.matchCard.className = "match-card empty";
    els.matchCard.innerHTML = `
      <p class="eyebrow">Connection card</p>
      <h2>Ready when you are.</h2>
      <p class="empty-copy">Run the demo or add yourself to reveal a match with a reason, a first question, and a tiny plan.</p>
    `;
    return;
  }

  const { person, candidate, score } = state.match;
  const matchScore = Math.max(62, Math.min(98, 62 + score));
  els.matchCard.className = "match-card";
  els.matchCard.innerHTML = `
    <p class="eyebrow">Connection card</p>
    <h2 class="match-names">${escapeHtml(person.name)} + ${escapeHtml(candidate.name)}</h2>
    <div class="match-score">${matchScore}% conversation fit</div>
    <div class="insight-grid">
      <section class="insight">
        <strong>Common thread</strong>
        <p>${escapeHtml(buildCommonThread(state.match))}</p>
      </section>
      <section class="insight">
        <strong>Why this match</strong>
        <p>${escapeHtml(buildReason(state.match))}</p>
      </section>
    </div>
    <p class="first-question">${escapeHtml(buildQuestion(state.match))}</p>
    <ol class="micro-plan">
      <li>Find each other and trade names first.</li>
      <li>Ask the question above without explaining the app.</li>
      <li>End by swapping one thing you can send each other later.</li>
    </ol>
  `;
}

function drawMap() {
  const canvas = els.canvas;
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);

  ctx.fillStyle = "#f3efe6";
  ctx.fillRect(0, 0, width, height);

  const participants = state.participants;
  if (!participants.length) return;

  const centerX = width / 2;
  const centerY = height / 2;
  const radiusX = width * 0.34;
  const radiusY = height * 0.3;
  const points = participants.map((person, index) => {
    const angle = (Math.PI * 2 * index) / participants.length - Math.PI / 2;
    return {
      person,
      x: centerX + Math.cos(angle) * radiusX,
      y: centerY + Math.sin(angle) * radiusY,
    };
  });

  ctx.strokeStyle = "rgba(32, 32, 29, 0.13)";
  ctx.lineWidth = 1;
  points.forEach((point, index) => {
    const next = points[(index + 1) % points.length];
    ctx.beginPath();
    ctx.moveTo(point.x, point.y);
    ctx.lineTo(next.x, next.y);
    ctx.stroke();
  });

  if (state.match) {
    const personPoint = points.find((point) => point.person.id === state.match.person.id);
    const candidatePoint = points.find((point) => point.person.id === state.match.candidate.id);
    if (personPoint && candidatePoint) {
      ctx.strokeStyle = "#d75b43";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(personPoint.x, personPoint.y);
      ctx.lineTo(candidatePoint.x, candidatePoint.y);
      ctx.stroke();
    }
  }

  points.forEach((point) => {
    const isSelected = point.person.id === state.selectedId;
    const isMatch =
      state.match &&
      (point.person.id === state.match.person.id || point.person.id === state.match.candidate.id);

    ctx.beginPath();
    ctx.arc(point.x, point.y, isSelected ? 29 : 24, 0, Math.PI * 2);
    ctx.fillStyle = isSelected ? "#04746f" : isMatch ? "#d89a22" : "#fffdfa";
    ctx.fill();
    ctx.lineWidth = isMatch ? 4 : 2;
    ctx.strokeStyle = isMatch ? "#20201d" : "#b8ad99";
    ctx.stroke();

    ctx.fillStyle = isSelected ? "#fffdfa" : "#20201d";
    ctx.font = "800 14px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials(point.person.name), point.x, point.y);

    ctx.fillStyle = "#716f68";
    ctx.font = "700 13px Inter, system-ui, sans-serif";
    ctx.fillText(point.person.name.slice(0, 12), point.x, point.y + 42);
  });
}

function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => {
    els.toast.classList.remove("show");
  }, 2400);
}

function boot() {
  state.participants = loadParticipants();
  showFeaturedMatch();
  saveParticipants();
  render();

  els.form.addEventListener("submit", handleSubmit);
  els.demoButton.addEventListener("click", runDemo);
  els.resetButton.addEventListener("click", resetRoom);
  els.copyRoomButton.addEventListener("click", copyRoomLink);
  window.addEventListener("resize", drawMap);

  const params = new URLSearchParams(window.location.search);
  if (params.get("demo") === "1") {
    window.setTimeout(runDemo, 150);
  }
}

boot();
