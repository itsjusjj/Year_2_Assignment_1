const habitMessages = {
  move: "Nice choice. Find a moment for movement that feels comfortable for you.",
  rest: "A good reminder. Give yourself permission to pause and recharge.",
  connect: "That matters. A quick message or a proper catch-up can both count.",
  help: "Reaching out is a strong step. A trusted person or health professional can listen."
};

const habitItems = [...document.querySelectorAll(".habit-item")];
const habitFeedback = document.querySelector("#habit-feedback");

habitItems.forEach((item) => {
  item.addEventListener("click", () => {
    habitItems.forEach((habit) => {
      const selected = habit === item;
      habit.classList.toggle("is-selected", selected);
      habit.setAttribute("aria-pressed", String(selected));
      habit.querySelector(".habit-check").textContent = selected ? "✓" : "+";
    });
    habitFeedback.textContent = habitMessages[item.dataset.habit];
  });
});

const healthDimensions = {
  activity: {
    title: "Physical activity",
    levels: [
      "Movement feels difficult to access right now. Limited movement over time can make strength, stamina, and mobility harder to maintain. Choose only activity that feels comfortable and safe for you.",
      "You get some movement, though it may be irregular. Gradually adding comfortable activity can help support stamina and muscle strength; short bouts count.",
      "Your activity is mixed. Regular movement you enjoy can support heart and lung fitness, muscles, bones, mood, and sleep.",
      "Movement is a steady part of your routine. It can support cardiovascular fitness, strength, and balance; rest and recovery still matter.",
      "You feel very supported by your movement routine. Maintain variety and recovery; more activity is not always better for every body."
    ]
  },
  sleep: {
    title: "Sleep",
    levels: [
      "Sleep often feels insufficient or disrupted. This may leave you tired and can affect concentration, mood, and recovery. If it persists or worries you, consider professional advice.",
      "Rest feels inconsistent. Tiredness may affect energy and focus during the day; a realistic wind-down routine may help.",
      "Sleep is mixed. More regular, restorative rest can support memory, mood, immune function, and energy.",
      "Sleep generally feels restorative. Adequate rest supports attention, mood, and physical recovery; occasional poor nights are normal.",
      "Sleep feels very supportive. Keep routines that work for you—sleep needs vary, and more is not always better."
    ]
  },
  nutrition: {
    title: "Nutrition",
    levels: [
      "Eating enough or getting nourishing foods feels difficult. Inadequate intake can affect energy and make it harder to meet nutrient needs; support with access or health concerns can help.",
      "Meals or food variety feel inconsistent. That can make energy and nutrient needs harder to meet; small realistic changes are more sustainable than strict rules.",
      "Nutrition feels mixed. A varied pattern can support energy, digestion, and nutrient needs; no single food makes or breaks health.",
      "Your eating pattern usually feels varied and nourishing. This can help meet nutrient needs and support energy and digestion.",
      "Nutrition feels very supportive and manageable. Keep it flexible; needs vary between people and life stages, and no diet needs to be perfect."
    ]
  },
  mental: {
    title: "Mental well-being",
    levels: [
      "You may be experiencing significant stress, low mood, or isolation. These can affect sleep, concentration, appetite, or tension in the body. Reaching out for support is worthwhile.",
      "Emotional strain may be hard to manage at times. Stress can show up as tiredness, tense muscles, or disrupted sleep; small support steps may help.",
      "Mental well-being feels mixed. Supportive relationships, enjoyable activity, and time to recover can help with stress and mood.",
      "You generally feel emotionally supported. Helpful coping strategies and connection can support mood, sleep, and daily functioning.",
      "Mental well-being feels very supportive right now. Maintain relationships and routines that help; feelings naturally change and support is always okay."
    ]
  },
  hydration: {
    title: "Hydration",
    levels: [
      "You may not be getting enough fluids for your needs. Dehydration can cause thirst, headache, dizziness, or tiredness. Fluid needs and medical advice vary.",
      "Hydration feels inconsistent. Not drinking enough may contribute to thirst or low energy; regular drinks can help, unless you have fluid limits.",
      "Hydration feels mixed. Needs change with activity, heat, and health; paying attention to thirst and your clinician’s advice can help.",
      "You usually drink enough for your needs. Fluids support temperature regulation, circulation, and digestion.",
      "Hydration feels very supportive. Avoid forcing excess water; some conditions require individualized fluid guidance."
    ]
  }
};

const radarCategories = [...document.querySelectorAll(".radar-category")];
const dimensionButtons = [...document.querySelectorAll(".dimension-button")];
const radarAxes = [...document.querySelectorAll(".radar-axis")];
const radarTierContainer = document.querySelector("#radar-tier-controls");
const radarProfile = document.querySelector("#radar-profile");
const dimensionTitle = document.querySelector("#dimension-title");
const dimensionDescription = document.querySelector("#dimension-description");
const tierLabels = ["Needs support", "Some support", "Mixed", "Mostly supportive", "Very supportive"];
const dimensionVectors = {
  activity: { x: 0, y: -1 },
  sleep: { x: 147 / 155, y: -48 / 155 },
  nutrition: { x: 91 / 155, y: 125 / 155 },
  mental: { x: -91 / 155, y: 125 / 155 },
  hydration: { x: -147 / 155, y: -48 / 155 }
};
const dimensionLevels = Object.fromEntries(Object.keys(healthDimensions).map((name) => [name, 3]));
let selectedDimension = "activity";

function createSvgElement(tagName, attributes) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tagName);
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
  return element;
}

function updateRadarProfile() {
  const points = Object.entries(dimensionVectors).map(([name, vector]) => {
    const radius = 155 * dimensionLevels[name] / 5;
    const x = 350 + vector.x * radius;
    const y = 280 + vector.y * radius;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  radarProfile.setAttribute("points", points.join(" "));
}

function updateDimensionDetail() {
  const dimension = healthDimensions[selectedDimension];
  const level = dimensionLevels[selectedDimension];
  dimensionTitle.textContent = `${dimension.title} · Level ${level} — ${tierLabels[level - 1]}`;
  dimensionDescription.textContent = dimension.levels[level - 1];
}

function selectHealthDimension(name) {
  const dimension = healthDimensions[name];
  if (!dimension) {
    console.error("Unknown health dimension:", name);
    return;
  }

  selectedDimension = name;
  radarCategories.forEach((category) => {
    const active = category.dataset.dimension === name;
    category.classList.toggle("is-active", active);
    category.setAttribute("aria-pressed", String(active));
  });
  dimensionButtons.forEach((button) => {
    const active = button.dataset.dimension === name;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  radarAxes.forEach((axis) => axis.classList.toggle("is-active", axis.dataset.axis === name));
  updateDimensionDetail();
}

function selectDimensionLevel(name, level) {
  if (!healthDimensions[name] || !Number.isInteger(level) || level < 1 || level > 5) {
    console.error("Invalid health dimension level selection:", { name, level });
    return;
  }
  dimensionLevels[name] = level;
  selectHealthDimension(name);
  updateRadarProfile();
  document.querySelectorAll(".radar-tier").forEach((tier) => {
    const selected = Number(tier.dataset.level) === dimensionLevels[tier.dataset.dimension];
    tier.classList.toggle("is-selected", selected);
    tier.setAttribute("aria-pressed", String(selected));
  });
}

function createRadarTier(name, level, vector) {
  const radius = 155 * level / 5;
  const x = (350 + vector.x * radius).toFixed(1);
  const y = (280 + vector.y * radius).toFixed(1);
  const tier = createSvgElement("g", {
    class: `radar-tier${dimensionLevels[name] === level ? " is-selected" : ""}`,
    "data-dimension": name,
    "data-level": level,
    role: "button",
    tabindex: "0",
    "aria-pressed": String(dimensionLevels[name] === level),
    "aria-label": `${healthDimensions[name].title}, level ${level} of 5`
  });
  tier.append(
    createSvgElement("circle", { class: "radar-tier-hit", cx: x, cy: y, r: 12 }),
    createSvgElement("circle", { class: "radar-tier-dot", cx: x, cy: y, r: 5 })
  );
  tier.addEventListener("click", () => selectDimensionLevel(name, level));
  tier.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    selectDimensionLevel(name, level);
  });
  radarTierContainer.append(tier);
}

Object.entries(dimensionVectors).forEach(([name, vector]) => {
  for (let level = 1; level <= 5; level += 1) createRadarTier(name, level, vector);
});

updateRadarProfile();

function initializeEverydayAnimations() {
  const flow = window.HealthMattersFlow;
  const section = document.querySelector(".health-dimensions-section");
  if (!flow || !section || !window.anime || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const gridLevels = [...section.querySelectorAll(".radar-grid polygon")];
  radarProfile.style.opacity = "0";
  gridLevels.forEach((level) => {
    level.style.opacity = "0";
  });

  flow.whenVisible(section, () => {
    anime.timeline()
      .add({
        targets: gridLevels,
        opacity: [0, 1],
        duration: 560,
        delay: anime.stagger(65),
        easing: "easeOutCubic"
      })
      .add({
        targets: radarProfile,
        opacity: [0, 1],
        scale: [0.94, 1],
        duration: 700,
        easing: "easeOutCubic"
      }, "-=300");
  });
}

radarCategories.forEach((category) => {
  category.addEventListener("click", () => selectHealthDimension(category.dataset.dimension));
  category.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    selectHealthDimension(category.dataset.dimension);
  });
});

dimensionButtons.forEach((button) => {
  button.addEventListener("click", () => selectHealthDimension(button.dataset.dimension));
});

initializeEverydayAnimations();
