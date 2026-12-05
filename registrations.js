const chart = document.querySelector("#registration-chart");
const readout = document.querySelector("#registration-readout");
const dataRows = [...document.querySelectorAll("#registration-data tbody tr")];
const observations = dataRows.map((row) => ({
  year: Number(row.dataset.year),
  value: Number(row.querySelector("[data-value]").dataset.value)
}));

const formatNumber = (value) => new Intl.NumberFormat("en-GB").format(value);
const svgElement = (name, attributes = {}, text = "") => {
  const element = document.createElementNS("http://www.w3.org/2000/svg", name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  if (text) element.textContent = text;
  return element;
};

if (!chart || !readout || observations.length < 2 || observations.some(({ year, value }) => !year || !value)) {
  throw new Error("Registration trend data is missing or invalid.");
}

const width = 1000;
const height = 460;
const margins = { top: 36, right: 34, bottom: 58, left: 92 };
const plotWidth = width - margins.left - margins.right;
const plotHeight = height - margins.top - margins.bottom;
const minValue = 58_000_000;
const maxValue = 65_000_000;
const xFor = (index) => margins.left + (plotWidth * index) / (observations.length - 1);
const yFor = (value) => margins.top + ((maxValue - value) / (maxValue - minValue)) * plotHeight;
const baseline = margins.top + plotHeight;

const defs = svgElement("defs");
const gradient = svgElement("linearGradient", { id: "registration-area-fill", x1: "0", x2: "0", y1: "0", y2: "1" });
gradient.append(
  svgElement("stop", { offset: "0%", "stop-color": "#78bdf1", "stop-opacity": "0.32" }),
  svgElement("stop", { offset: "100%", "stop-color": "#78bdf1", "stop-opacity": "0.02" })
);
defs.append(gradient);
chart.append(defs);

const grid = svgElement("g", { class: "registration-grid", "aria-hidden": "true" });
[58_000_000, 60_000_000, 62_000_000, 64_000_000].forEach((value) => {
  const y = yFor(value);
  grid.append(
    svgElement("line", { x1: margins.left, y1: y, x2: width - margins.right, y2: y }),
    svgElement("text", { x: margins.left - 16, y: y + 4, "text-anchor": "end" }, `${Math.round(value / 1_000_000)}m`)
  );
});
chart.append(grid);

const points = observations.map((observation, index) => ({
  ...observation,
  x: xFor(index),
  y: yFor(observation.value)
}));
const linePath = points.map(({ x, y }, index) => `${index ? "L" : "M"} ${x} ${y}`).join(" ");
const areaPath = `${linePath} L ${points.at(-1).x} ${baseline} L ${points[0].x} ${baseline} Z`;

chart.append(
  svgElement("path", { class: "registration-area", d: areaPath }),
  svgElement("path", { class: "registration-line", d: linePath })
);

const yearAxis = svgElement("g", { class: "registration-year-axis", "aria-hidden": "true" });
points.forEach(({ year, x }) => {
  yearAxis.append(svgElement("text", { x, y: baseline + 30, "text-anchor": "middle" }, String(year)));
});
chart.append(yearAxis);

const pointElements = points.map((point, index) => {
  const circle = svgElement("circle", {
    class: "registration-point",
    cx: point.x,
    cy: point.y,
    r: 7,
    tabindex: "0",
    role: "button",
    "aria-label": `November ${point.year}: ${formatNumber(point.value)} patients registered in England`,
    "aria-pressed": "false"
  });
  const selectPoint = () => {
    pointElements.forEach((element, pointIndex) => {
      const selected = pointIndex === index;
      element.classList.toggle("is-selected", selected);
      element.setAttribute("aria-pressed", String(selected));
    });

    const previous = observations[index - 1];
    if (!previous) {
      readout.textContent = `November ${point.year}: ${formatNumber(point.value)} patients registered in England. This is the earliest year shown.`;
      return;
    }

    const change = point.value - previous.value;
    const direction = change >= 0 ? "up" : "down";
    const percentage = (Math.abs(change) / previous.value) * 100;
    readout.textContent = `November ${point.year}: ${formatNumber(point.value)} patients registered in England, ${direction} ${formatNumber(Math.abs(change))} (${percentage.toFixed(1)}%) from November ${previous.year}.`;
  };

  circle.addEventListener("mouseenter", selectPoint);
  circle.addEventListener("focus", selectPoint);
  circle.addEventListener("click", selectPoint);
  circle.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectPoint();
    }
  });
  chart.append(circle);
  return circle;
});

const latest = observations.at(-1);
const earliest = observations[0];
const longTermChange = latest.value - earliest.value;
const longTermPercentage = (longTermChange / earliest.value) * 100;
document.querySelector("#registration-latest-total").textContent = formatNumber(latest.value);
const longTermChangeElement = document.querySelector("#registration-long-change");
const longTermChangePercentage = document.createElement("small");
longTermChangePercentage.textContent = `(+${longTermPercentage.toFixed(1)}%)`;
longTermChangeElement.replaceChildren(
  document.createTextNode(`+${formatNumber(longTermChange)} `),
  longTermChangePercentage
);
pointElements.at(-1).dispatchEvent(new Event("mouseenter"));

function animateWhenVisible(element, animation) {
  if (!("IntersectionObserver" in window)) {
    animation();
    return;
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    animation();
  }, { threshold: 0.15 });

  observer.observe(element);
}

function initializeRegistrationAnimations() {
  if (!window.anime || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const line = chart.querySelector(".registration-line");
  const area = chart.querySelector(".registration-area");
  const chartCard = chart.closest(".registration-chart-card");
  const lineLength = line.getTotalLength();
  line.style.strokeDasharray = String(lineLength);
  line.style.strokeDashoffset = String(lineLength);
  area.style.opacity = "0";
  pointElements.forEach((point) => {
    point.style.opacity = "0";
  });

  animateWhenVisible(chartCard, () => {
    anime.timeline()
      .add({
        targets: line,
        strokeDashoffset: [lineLength, 0],
        duration: 1400,
        easing: "easeInOutSine"
      })
      .add({
        targets: area,
        opacity: [0, 1],
        duration: 650,
        easing: "easeOutQuad"
      }, "-=650")
      .add({
        targets: pointElements,
        opacity: [0, 1],
        duration: 350,
        delay: anime.stagger(65),
        easing: "easeOutQuad"
      }, "-=500");
  });

  const nextStep = document.querySelector(".registration-next-step");
  const nextStepContent = nextStep.querySelectorAll(".eyebrow, h2, .registration-next-step-copy > p, .registration-next-step-actions a");
  animateWhenVisible(nextStep, () => {
    anime({
      targets: nextStepContent,
      opacity: [0.6, 1],
      translateY: [12, 0],
      duration: 550,
      delay: anime.stagger(80),
      easing: "easeOutQuad"
    });
  });
}

initializeRegistrationAnimations();
