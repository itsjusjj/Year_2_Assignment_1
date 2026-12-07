(() => {
  const cover = document.querySelector("#entry-cover");
  const hint = document.querySelector("#entry-hint");
  const pageContent = document.querySelectorAll(".site-header, main, .site-footer");
  let fallbackTimer;
  let canContinue = false;

  if (!cover || !hint) {
    throw new Error("The entry cover or its cursor hint is missing.");
  }

  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  if (window.location.hash) {
    history.replaceState(history.state, "", `${window.location.pathname}${window.location.search}`);
  }

  window.addEventListener("pageshow", () => {
    const scrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    document.documentElement.style.scrollBehavior = scrollBehavior;
  }, { once: true });

  cover.focus({ preventScroll: true });

  const enableContinue = (modelReady) => {
    canContinue = true;
    cover.setAttribute("aria-disabled", "false");
    hint.textContent = modelReady
      ? "MODEL READY · LEFT CLICK TO CONTINUE"
      : "MODEL UNAVAILABLE · LEFT CLICK TO CONTINUE";
  };

  document.addEventListener("health:brain-model-ready", () => enableContinue(true), { once: true });
  document.addEventListener("health:brain-model-error", () => enableContinue(false), { once: true });

  cover.addEventListener("pointermove", (event) => {
    const margin = 12;
    const gap = 18;
    const bounds = hint.getBoundingClientRect();
    const maxX = Math.max(margin, window.innerWidth - bounds.width - margin);
    const maxY = Math.max(margin, window.innerHeight - bounds.height - margin);
    const x = event.clientX + gap + bounds.width > window.innerWidth
      ? event.clientX - bounds.width - gap
      : event.clientX + gap;
    const y = event.clientY + gap + bounds.height > window.innerHeight
      ? event.clientY - bounds.height - gap
      : event.clientY + gap;

    hint.style.left = `${Math.min(Math.max(x, margin), maxX)}px`;
    hint.style.top = `${Math.min(Math.max(y, margin), maxY)}px`;
  });

  const releasePage = () => {
    window.clearTimeout(fallbackTimer);
    cover.removeEventListener("transitionend", finishTransition);
    cover.remove();
    document.body.classList.remove("is-entry-locked");
    pageContent.forEach((element) => element.removeAttribute("inert"));
  };

  const finishTransition = (event) => {
    if (event.target === cover && event.propertyName === "opacity") {
      releasePage();
    }
  };

  cover.addEventListener("click", (event) => {
    if (!canContinue || event.button !== 0 || cover.classList.contains("is-leaving")) return;

    cover.classList.add("is-leaving");
    cover.inert = true;
    cover.addEventListener("transitionend", finishTransition);
    fallbackTimer = window.setTimeout(releasePage, 600);
  });
})();
