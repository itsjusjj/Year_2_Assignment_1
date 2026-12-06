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
    description: "Movement that suits your body, interests, and circumstances—from a walk to a sport."
  },
  sleep: {
    title: "Sleep",
    description: "Rest and sleep support energy, mood, memory, and everyday functioning."
  },
  nutrition: {
    title: "Nutrition",
    description: "A varied, nourishing diet can support energy and health. Needs differ between people."
  },
  mental: {
    title: "Mental well-being",
    description: "Mental well-being can involve emotions, stress, connection, and finding support when needed."
  },
  hydration: {
    title: "Hydration",
    description: "Fluids support everyday body functions. Needs can vary with activity, weather, and health."
  }
};

const radarCategories = [...document.querySelectorAll(".radar-category")];
const dimensionButtons = [...document.querySelectorAll(".dimension-button")];
const radarAxes = [...document.querySelectorAll(".radar-axis")];
const dimensionTitle = document.querySelector("#dimension-title");
const dimensionDescription = document.querySelector("#dimension-description");

function selectHealthDimension(name) {
  const dimension = healthDimensions[name];
  if (!dimension) return;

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
  dimensionTitle.textContent = dimension.title;
  dimensionDescription.textContent = dimension.description;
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
