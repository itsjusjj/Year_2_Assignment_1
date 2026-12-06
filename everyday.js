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
