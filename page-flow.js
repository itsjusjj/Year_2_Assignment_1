(() => {
  const canAnimate = window.anime && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function whenVisible(element, animation) {
    if (!canAnimate || !element) return;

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

  function revealWhenVisible(element, targets, options = {}) {
    if (!element) return;
    const animatedElements = typeof targets === "string" ? element.querySelectorAll(targets) : targets;
    if (!animatedElements || animatedElements.length === 0) return;

    whenVisible(element, () => window.anime({
      targets: animatedElements,
      opacity: [options.startOpacity || 0.65, 1],
      translateY: [options.distance || 16, 0],
      duration: options.duration || 720,
      delay: window.anime.stagger(options.stagger || 90),
      easing: options.easing || "easeOutCubic"
    }));
  }

  window.HealthMattersFlow = { whenVisible, revealWhenVisible };

  document.querySelectorAll("[data-flow-reveal]").forEach((section) => {
    revealWhenVisible(section, section.querySelectorAll("[data-flow-item]"));
  });
})();
