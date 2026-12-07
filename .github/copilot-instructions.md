# Health Matters page motion standard

Use the shared motion system for every new page and every substantial new section:

- Load Anime.js, then `page-flow.js`, then page-specific scripts, all with `defer`.
- Mark a section with `data-flow-reveal` and its main content blocks with `data-flow-item` for the standard viewport-triggered reveal. For custom sequences, use `window.HealthMattersFlow.whenVisible` or `revealWhenVisible` rather than adding another observer.
- Use the shared reveal defaults and the CSS tokens `--motion-ease`, `--motion-fast`, and `--motion-medium`. Keep movement subtle and avoid bouncy easing unless specifically requested.
- Respect `prefers-reduced-motion`: custom JavaScript animations must be skipped when it is enabled, and content must remain visible without animation.
- Keep interactions usable during and after animations, including keyboard access and clear focus states.
