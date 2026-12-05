const organInfo = {
  heart: {
    number: "01",
    title: "Your heart",
    system: "THE CIRCULATORY SYSTEM",
    kicker: "01 — KEEPING TIME",
    symbol: "♡",
    description: "About the size of your fist, your heart moves blood around your body. That blood carries oxygen and nutrients where they’re needed.",
    tip: "Find movement you enjoy. A walk, a dance break, or a bike ride all count.",
    fact: "Your heart beats around 100,000 times a day on average."
  },
  lungs: {
    number: "02",
    title: "Your lungs",
    system: "THE RESPIRATORY SYSTEM",
    kicker: "02 — BREATHING IN",
    symbol: "≈",
    description: "Your lungs bring oxygen into your body when you breathe in, and help you breathe out carbon dioxide your body doesn’t need.",
    tip: "Step outside for a little fresh air when you can, and avoid smoking or vaping.",
    fact: "Your lungs work with your breathing muscles, including the diaphragm."
  },
  brain: {
    number: "03",
    title: "Your brain",
    system: "THE NERVOUS SYSTEM",
    kicker: "03 — MAKING CONNECTIONS",
    symbol: "✳",
    description: "Your brain helps you think, learn, feel, remember, and coordinate movement. It communicates with the rest of your body through the nervous system.",
    tip: "Give yourself time to rest, connect with people, and ask for support when you need it.",
    fact: "Sleep supports your brain and overall well-being."
  }
};

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const organTabs = [...document.querySelectorAll(".organ-tab")];
const bodyMarkers = [...document.querySelectorAll(".body-marker")];
const organCard = document.querySelector(".organ-card");

function selectOrgan(name) {
  const info = organInfo[name];
  if (!info) return;

  organTabs.forEach((tab) => {
    const active = tab.dataset.organ === name;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-pressed", String(active));
  });

  document.querySelector("#organ-kicker").textContent = info.kicker;
  document.querySelector("#organ-title").textContent = info.title;
  document.querySelector("#organ-description").textContent = info.description;
  document.querySelector("#organ-tip").textContent = info.tip;
  document.querySelector("#organ-fact").textContent = info.fact;
  document.querySelector("#organ-symbol").textContent = info.symbol;
  document.querySelector("#organ-art-label").textContent = info.system;
  document.querySelector("#organ-art").dataset.organ = name;

  if (!reducedMotion && window.anime) {
    anime({
      targets: "#organ-symbol",
      scale: [0.86, 1],
      opacity: [0.6, 1],
      duration: 450,
      easing: "easeOutElastic(1, .7)"
    });
  }
}

organTabs.forEach((tab) => tab.addEventListener("click", () => selectOrgan(tab.dataset.organ)));
bodyMarkers.forEach((marker) => marker.addEventListener("click", () => {
  selectOrgan(marker.dataset.organ);
  document.querySelector("#body-map").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
}));

const habitMessages = {
  move: "Nice choice. Find a moment for movement that feels comfortable for you.",
  rest: "A good reminder. Give yourself permission to pause and recharge.",
  connect: "That matters. A quick message or a proper catch-up can both count.",
  help: "Reaching out is a strong step. A trusted person or health professional can listen."
};

document.querySelectorAll(".habit-item").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".habit-item").forEach((habit) => {
      const selected = habit === item;
      habit.classList.toggle("is-selected", selected);
      habit.setAttribute("aria-pressed", String(selected));
      habit.querySelector(".habit-check").textContent = selected ? "✓" : "+";
    });
    document.querySelector("#habit-feedback").textContent = habitMessages[item.dataset.habit];
  });
});

if (!reducedMotion) {
  if (window.anime) {
    anime({
      targets: ".body-marker span",
      scale: [1, 1.8],
      opacity: [1, 0.55],
      delay: anime.stagger(350),
      duration: 1100,
      direction: "alternate",
      loop: true,
      easing: "easeInOutSine"
    });
    anime({
      targets: ".orbit-two",
      rotate: "1turn",
      duration: 50000,
      loop: true,
      easing: "linear"
    });
  }

  if (window.gsap) {
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    gsap.from(".hero-copy > *", { y: 22, opacity: 0, duration: 0.8, stagger: 0.12, ease: "power2.out" });
    gsap.from(".body-illustration", { y: 24, opacity: 0, duration: 1, delay: 0.2, ease: "power2.out" });

    if (window.ScrollTrigger) {
      gsap.utils.toArray(".section-heading, .explorer, .everyday-heading, .habit-list, .goal-content").forEach((element) => {
        gsap.from(element, {
          y: 28,
          opacity: 0,
          duration: 0.75,
          ease: "power2.out",
          scrollTrigger: { trigger: element, start: "top 84%", once: true }
        });
      });
    }
  }
}
