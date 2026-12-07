const organInfo = {
  heart: {
    title: "Your heart",
    system: "THE CIRCULATORY SYSTEM",
    kicker: "BEATING STRONG",
    symbol: "♥",
    description: "The heart is a fist-sized organ that pumps blood throughout your body. It’s your circulatory system’s main organ. Muscle and tissue make up this powerhouse organ.",
    fact: "Your heart walls are the muscles that contract (squeeze) and relax to send blood throughout your body. A layer of muscular tissue called the septum divides your heart walls into the left and right sides."
  },
  lungs: {
    title: "Your lungs",
    system: "THE RESPIRATORY SYSTEM",
    kicker: "BREATHING IN",
    symbol: "≈",
    description: "Your lungs are a pair of organs that are the main part of your respiratory system, a network of structures and tissues that allow you to breathe. They pull air into your body so your tissues can get oxygen.",
    fact: "You have two lungs, a right and a left. Many people think of them like balloons. But they’re actually made up of spongy tissue."
  },
  brain: {
    title: "Your brain",
    system: "THE NERVOUS SYSTEM",
    kicker: "MAKING CONNECTIONS",
    symbol: "✳",
    description: "Your brain is a complex organ that regulates everything you do, like your senses, emotions, thoughts, memories, movement and behavior. It even controls body processes you don’t have to think about, like your breathing, body temperature and your heart rate.",
    fact: "Your brain’s job is to send, receive and process signals sent through your central nervous system. These signals are messages that carry information from your five senses (sight, smell, sound, touch and taste)."
  }
};

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const organTabs = [...document.querySelectorAll(".organ-tab")];
const organButton = document.querySelector("#organ-symbol");
const heartbeatStatus = document.querySelector("#heartbeat-status");
let isDarkModeEnabled = false;

function initializeSectionAnimations() {
  const flow = window.HealthMattersFlow;
  if (!flow) return;

  const revealGroups = [
    { trigger: ".section-heading", targets: ".section-heading > *" },
    { trigger: ".explorer", targets: ".explorer-sidebar, .organ-card" },
    { trigger: ".goal-content", targets: ".goal-content > *" }
  ];

  revealGroups.forEach(({ trigger, targets }) => {
    const triggerElement = document.querySelector(trigger);
    const animatedElements = document.querySelectorAll(targets);
    if (!triggerElement || animatedElements.length === 0) return;
    flow.revealWhenVisible(triggerElement, animatedElements);
  });
}

function initializeBrainViewer() {
  const stage = document.querySelector("#brain-viewer");
  const status = document.querySelector("#brain-status-text");
  const regionStatus = document.querySelector("#brain-region-status");
  const selectionStatus = document.querySelector("#brain-selection-status");
  const brainCanvas = stage.querySelector("#brain-canvas");
  const modelToggle = document.querySelector("#brain-model-toggle");
  const resetButton = document.querySelector("#brain-reset");
  const regionButtons = [...document.querySelectorAll(".brain-term")];
  const regionDefinitions = {
    frontal: {
      title: "Frontal lobe",
      label: "FRONTAL LOBE",
      matches: (x, y, z) => z > 0.18 && y > -0.5,
      direction: [0, 0.12, 1]
    },
    temporal: {
      title: "Temporal lobes",
      label: "TEMPORAL LOBES",
      matches: (x, y) => Math.abs(x) > 0.48 && y > -0.55 && y < 0.38,
      direction: [1, 0.08, 0.2]
    },
    cerebellum: {
      title: "Cerebellum",
      label: "CEREBELLUM",
      matches: (x, y, z) => z < -0.18 && y < 0.18 && y > -0.75,
      direction: [0, 0.12, -1]
    },
    brainstem: {
      title: "Brainstem",
      label: "BRAINSTEM",
      matches: (x, y) => Math.abs(x) < 0.26 && y < -0.35,
      direction: [0.08, 0.35, 1]
    }
  };
  let regionPointSets = [];
  let regionCenters = {};
  let selectedRegion = null;
  let brainReady = false;
  let viewerError = false;
  let modelSize = 0;
  let modelHidden = false;
  let autoRotateBeforePause = !reducedMotion;
  let introReady = false;
  let introTransitioning = false;
  let scrollRequested = false;
  let touchStartY = null;
  let introTransitionTimer;
  const introBody = document.body;
  const orbit = stage.querySelector(".viewer-orbit.orbit-two");

  const removeIntroInputListeners = () => {
    document.removeEventListener("wheel", handleIntroWheel, true);
    document.removeEventListener("keydown", handleIntroKeydown, true);
    document.removeEventListener("touchstart", handleIntroTouchStart, true);
    document.removeEventListener("touchmove", handleIntroTouchMove, true);
  };
  const finishIntroTransition = () => {
    introBody.classList.remove("is-brain-intro");
    window.scrollTo(0, 0);
    syncModelViewOffset();
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        introBody.classList.remove("is-brain-intro-ready", "is-brain-intro-exiting");
      });
    });
  };
  const beginIntroTransition = () => {
    if (!introReady || introTransitioning || viewerError) return;
    introTransitioning = true;
    removeIntroInputListeners();
    if (reducedMotion) {
      finishIntroTransition();
      return;
    }
    introBody.classList.add("is-brain-intro-exiting");
    introTransitionTimer = window.setTimeout(finishIntroTransition, 340);
  };
  const requestIntroTransition = () => {
    scrollRequested = true;
    beginIntroTransition();
  };
  const handleIntroWheel = (event) => {
    if (!introBody.classList.contains("is-brain-intro") || (!event.deltaX && !event.deltaY)) return;
    event.preventDefault();
    event.stopPropagation();
    requestIntroTransition();
  };
  const handleIntroKeydown = (event) => {
    if (!introBody.classList.contains("is-brain-intro")) return;
    if (!["ArrowDown", "ArrowUp", "PageDown", "PageUp"].includes(event.key) && event.code !== "Space") return;
    event.preventDefault();
    requestIntroTransition();
  };
  const handleIntroTouchStart = (event) => {
    if (!introBody.classList.contains("is-brain-intro") || event.touches.length !== 1) {
      touchStartY = null;
      return;
    }
    touchStartY = event.touches[0].clientY;
    event.stopPropagation();
  };
  const handleIntroTouchMove = (event) => {
    if (!introBody.classList.contains("is-brain-intro") || touchStartY === null || event.touches.length !== 1) return;
    if (Math.abs(event.touches[0].clientY - touchStartY) < 24) return;
    event.preventDefault();
    event.stopPropagation();
    touchStartY = null;
    requestIntroTransition();
  };
  const completeBrainFormation = () => {
    if (viewerError || !introBody.classList.contains("is-brain-intro")) return;
    introReady = true;
    introBody.classList.add("is-brain-intro-ready");
    if (scrollRequested) beginIntroTransition();
  };

  if (introBody.classList.contains("is-brain-intro")) {
    document.addEventListener("wheel", handleIntroWheel, { capture: true, passive: false });
    document.addEventListener("keydown", handleIntroKeydown, true);
    document.addEventListener("touchstart", handleIntroTouchStart, { capture: true, passive: true });
    document.addEventListener("touchmove", handleIntroTouchMove, { capture: true, passive: false });
  }

  const setOrbitAnimation = (enabled) => {
    if (!window.anime) return;
    anime.remove(orbit);
    if (!enabled || reducedMotion) return;
    anime({
      targets: orbit,
      rotate: "1turn",
      duration: 50000,
      loop: true,
      easing: "linear"
    });
  };
  setOrbitAnimation(true);

  const updateRegionHighlight = (previousName, name) => {
    regionPointSets.forEach(({ attribute, masks }) => {
      const colors = attribute.array;
      const previousMask = previousName && masks[previousName];
      if (previousMask) {
        for (let index = 0; index < previousMask.length; index += 1) {
          if (!previousMask[index]) continue;
          const offset = index * 3;
          colors[offset] = baseColor.r;
          colors[offset + 1] = baseColor.g;
          colors[offset + 2] = baseColor.b;
        }
      }

      const nextMask = name && masks[name];
      if (nextMask) {
        for (let index = 0; index < nextMask.length; index += 1) {
          if (!nextMask[index]) continue;
          const offset = index * 3;
          colors[offset] = highlightColor.r;
          colors[offset + 1] = highlightColor.g;
          colors[offset + 2] = highlightColor.b;
        }
      }
      attribute.needsUpdate = true;
    });
  };

  const focusRegion = (name) => {
    const definition = regionDefinitions[name];
    const center = regionCenters[name];
    if (!center) {
      regionStatus.textContent = `${definition.label} · NOT FOUND`;
      selectionStatus.textContent = `${definition.title} could not be located on the model.`;
      return false;
    }

    controls.autoRotate = false;
    autoRotateBeforePause = false;
    const direction = new THREE.Vector3(...definition.direction).normalize();
    const destination = center.clone().addScaledVector(direction, modelSize * 1.55);
    if (!reducedMotion && window.gsap) {
      gsap.killTweensOf(camera.position);
      gsap.killTweensOf(controls.target);
      gsap.to(camera.position, {
        x: destination.x,
        y: destination.y,
        z: destination.z,
        duration: 1.05,
        ease: "power3.inOut",
        onUpdate: () => controls.update()
      });
      gsap.to(controls.target, {
        x: center.x,
        y: center.y,
        z: center.z,
        duration: 1.05,
        ease: "power3.inOut",
        onUpdate: () => controls.update()
      });
    } else {
      camera.position.copy(destination);
      controls.target.copy(center);
      controls.update();
    }
    return true;
  };

  const selectRegion = (name) => {
    const previousRegion = selectedRegion;
    selectedRegion = name;
    regionButtons.forEach((button) => {
      const active = button.dataset.region === name;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
      button.closest(".brain-fact").classList.toggle("is-active", active);
    });

    if (!name) {
      regionStatus.textContent = "SELECT AN AREA IN THE TEXT";
      if (brainReady) updateRegionHighlight(previousRegion, null);
      selectionStatus.textContent = viewerError
        ? "The 3D model is unavailable. Check the message over the viewer."
        : "Overview restored. Select an area name to explore it.";
      return;
    }

    if (viewerError) {
      regionStatus.textContent = "MODEL UNAVAILABLE";
      selectionStatus.textContent = "The 3D model is unavailable. Check the message over the viewer.";
      return;
    }

    if (!brainReady) {
      regionStatus.textContent = "LOADING · FOCUS WILL FOLLOW";
      selectionStatus.textContent = `${regionDefinitions[name].title} selected. Its focus will activate when the model loads.`;
      return;
    }

    updateRegionHighlight(previousRegion, name);
    if (focusRegion(name)) {
      regionStatus.textContent = `FOCUS · ${regionDefinitions[name].label}`;
      selectionStatus.textContent = `${regionDefinitions[name].title} selected. The model is focused on it.`;
    }
  };

  regionButtons.forEach((button) => {
    button.addEventListener("click", () => selectRegion(button.dataset.region));
  });

  const setError = (message, error) => {
    viewerError = true;
    stage.classList.add("has-error");
    status.textContent = message;
    if (introTransitionTimer) window.clearTimeout(introTransitionTimer);
    removeIntroInputListeners();
    introBody.classList.remove("is-brain-intro", "is-brain-intro-ready", "is-brain-intro-exiting");
    if (selectedRegion) {
      regionStatus.textContent = "MODEL UNAVAILABLE";
      selectionStatus.textContent = "The 3D model is unavailable. Check the message over the viewer.";
    }
    if (error) console.error("Brain 3D viewer:", error);
  };

  if (!window.THREE?.FBXLoader || !window.THREE?.OrbitControls) {
    setError("The 3D viewer libraries could not load. Check your connection and reload.");
    return;
  }

  const baseColor = new THREE.Color(0xc77668);
  const highlightColor = new THREE.Color(0x78bdf1);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: brainCanvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });
  } catch (error) {
    setError("WebGL is unavailable in this browser, so the 3D model cannot be displayed.", error);
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 10000);
  scene.add(new THREE.HemisphereLight(0xfff8eb, 0x536e65, 1.7));

  const keyLight = new THREE.DirectionalLight(0xffdfc5, 2.4);
  keyLight.position.set(3, 5, 6);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xd3efcf, 1.5);
  fillLight.position.set(-5, 1, -3);
  scene.add(fillLight);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !reducedMotion;
  controls.enablePan = false;
  controls.autoRotate = !reducedMotion;
  controls.autoRotateSpeed = 0.7;
  controls.addEventListener("start", () => {
    controls.autoRotate = false;
    autoRotateBeforePause = false;
  });
  const renderModel = () => {
    controls.update();
    renderer.render(scene, camera);
  };

  const syncModelViewOffset = () => {
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    if (introBody.classList.contains("is-brain-intro")) {
      camera.clearViewOffset();
      camera.updateProjectionMatrix();
      return;
    }
    if (!brainReady) return;

    const targetFraction = window.matchMedia("(min-width: 1200px)").matches
      ? 0.72
      : window.matchMedia("(min-width: 901px)").matches
        ? 0.65
        : 0.5;
    camera.setViewOffset(width, height, -(targetFraction - 0.5) * width, 0, width, height);
  };

  const resizeViewer = () => {
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    syncModelViewOffset();
  };

  if (window.ResizeObserver) {
    const resizeObserver = new ResizeObserver(resizeViewer);
    resizeObserver.observe(stage);
  } else {
    window.addEventListener("resize", resizeViewer);
  }
  resizeViewer();

  const loader = new THREE.FBXLoader();
  loader.load(
    "./Assets/Brain.fbx",
    (brain) => {
      const bounds = new THREE.Box3().setFromObject(brain);
      if (bounds.isEmpty()) {
        setError("The brain model file is empty or could not be displayed.");
        return;
      }

      const center = bounds.getCenter(new THREE.Vector3());
      const size = bounds.getSize(new THREE.Vector3());
      const largestDimension = Math.max(size.x, size.y, size.z);
      if (!Number.isFinite(largestDimension) || largestDimension <= 0) {
        setError("The brain model has invalid dimensions and could not be displayed.");
        return;
      }
      modelSize = largestDimension;

      const meshes = [];
      brain.traverse((object) => {
        if (object.isMesh) meshes.push(object);
      });
      if (!meshes.length) {
        setError("The brain model file does not contain any displayable geometry.");
        return;
      }

      const regionSums = Object.fromEntries(
        Object.keys(regionDefinitions).map((name) => [name, new THREE.Vector3()])
      );
      const regionCounts = Object.fromEntries(
        Object.keys(regionDefinitions).map((name) => [name, 0])
      );
      const regionEntries = Object.entries(regionDefinitions);
      const pointSets = [];
      let geometryError = false;
      meshes.forEach((mesh) => {
        const position = mesh.geometry.attributes.position;
        if (!position) {
          geometryError = true;
          return;
        }

        mesh.updateWorldMatrix(true, false);
        const masks = Object.fromEntries(
          Object.keys(regionDefinitions).map((name) => [name, new Uint8Array(position.count)])
        );
        const colors = new Float32Array(position.count * 3);
        const startPositions = new Float32Array(position.count * 3);
        const assemblyDelays = new Float32Array(position.count);
        const point = new THREE.Vector3();
        for (let index = 0; index < position.count; index += 1) {
          const offset = index * 3;
          colors[offset] = baseColor.r;
          colors[offset + 1] = baseColor.g;
          colors[offset + 2] = baseColor.b;

          const directionZ = Math.random() * 2 - 1;
          const directionAngle = Math.random() * Math.PI * 2;
          const directionRadius = Math.sqrt(1 - directionZ * directionZ);
          const scatterDistance = largestDimension * (0.18 + Math.random() * 0.42);
          startPositions[offset] = position.array[offset]
            + Math.cos(directionAngle) * directionRadius * scatterDistance;
          startPositions[offset + 1] = position.array[offset + 1]
            + directionZ * scatterDistance;
          startPositions[offset + 2] = position.array[offset + 2]
            + Math.sin(directionAngle) * directionRadius * scatterDistance;
          assemblyDelays[index] = Math.random() * 0.45;

          point.fromBufferAttribute(position, index)
            .applyMatrix4(mesh.matrixWorld)
            .sub(center);
          const x = point.x / (size.x / 2);
          const y = point.y / (size.y / 2);
          const z = point.z / (size.z / 2);
          for (let regionIndex = 0; regionIndex < regionEntries.length; regionIndex += 1) {
            const [name, definition] = regionEntries[regionIndex];
            if (!definition.matches(x, y, z)) continue;
            masks[name][index] = 1;
            regionSums[name].add(point);
            regionCounts[name] += 1;
          }
        }

        const colorAttribute = new THREE.BufferAttribute(colors, 3);
        colorAttribute.setUsage(THREE.DynamicDrawUsage);
        mesh.geometry.setAttribute("color", colorAttribute);
        mesh.geometry.setAttribute("aStartPosition", new THREE.BufferAttribute(startPositions, 3));
        mesh.geometry.setAttribute("aAssemblyDelay", new THREE.BufferAttribute(assemblyDelays, 1));
        pointSets.push({ mesh, masks, attribute: colorAttribute });
      });

      if (geometryError || pointSets.length !== meshes.length) {
        setError("The brain model geometry is incomplete and could not be displayed.");
        return;
      }

      const pointMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 1.5,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.88,
        vertexColors: true,
        depthWrite: false
      });
      const assemblyProgress = { value: reducedMotion ? 1 : 0 };
      pointMaterial.onBeforeCompile = (shader) => {
        shader.uniforms.uAssemblyProgress = assemblyProgress;
        shader.vertexShader = shader.vertexShader
          .replace(
            "#include <common>",
            `#include <common>
            attribute vec3 aStartPosition;
            attribute float aAssemblyDelay;
            uniform float uAssemblyProgress;`
          )
          .replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
            float particleProgress = clamp((uAssemblyProgress - aAssemblyDelay) / (1.0 - aAssemblyDelay), 0.0, 1.0);
            particleProgress = particleProgress * particleProgress * (3.0 - 2.0 * particleProgress);
            transformed = mix(aStartPosition, transformed, particleProgress);`
          );
      };
      pointSets.forEach(({ mesh, masks, attribute }) => {
        const points = new THREE.Points(mesh.geometry, pointMaterial);
        points.position.copy(mesh.position);
        points.quaternion.copy(mesh.quaternion);
        points.scale.copy(mesh.scale);
        mesh.parent.add(points);
        mesh.visible = false;
        regionPointSets.push({ masks, attribute });
      });

      Object.keys(regionDefinitions).forEach((name) => {
        if (regionCounts[name]) {
          regionCenters[name] = regionSums[name].divideScalar(regionCounts[name]);
        }
      });

      brain.position.sub(center);
      scene.add(brain);

      camera.near = largestDimension / 1000;
      camera.far = largestDimension * 20;
      camera.position.set(0, 0, largestDimension * 1.75);
      camera.updateProjectionMatrix();
      controls.target.set(0, 0, 0);
      controls.minDistance = largestDimension * 0.65;
      controls.maxDistance = largestDimension * 5;
      controls.update();
      controls.saveState();

      resetButton.disabled = false;
      modelToggle.disabled = false;
      stage.classList.add("is-ready");
      status.textContent = "3D brain model ready.";
      brainReady = true;
      if (selectedRegion) {
        updateRegionHighlight(null, selectedRegion);
        if (focusRegion(selectedRegion)) {
          regionStatus.textContent = `FOCUS · ${regionDefinitions[selectedRegion].label}`;
          selectionStatus.textContent = `${regionDefinitions[selectedRegion].title} selected. The model is focused on it.`;
        }
      } else {
        regionStatus.textContent = "SELECT AN AREA IN THE TEXT";
      }
      renderer.setAnimationLoop(modelHidden ? null : renderModel);
      if (reducedMotion || !window.gsap) {
        assemblyProgress.value = 1;
        completeBrainFormation();
      } else {
        gsap.to(assemblyProgress, {
          value: 1,
          duration: 2.6,
          ease: "power2.inOut",
          onComplete: completeBrainFormation
        });
      }
    },
    (progress) => {
      if (progress.lengthComputable) {
        status.textContent = `Loading brain model · ${Math.round((progress.loaded / progress.total) * 100)}%`;
      }
    },
    (error) => {
      setError("Could not load Assets/Brain.fbx. Run this site on a local server and reload.", error);
    }
  );

  resetButton.addEventListener("click", () => {
    if (window.gsap) {
      gsap.killTweensOf(camera.position);
      gsap.killTweensOf(controls.target);
    }
    selectRegion(null);
    controls.reset();
    controls.autoRotate = !reducedMotion;
    autoRotateBeforePause = controls.autoRotate;
  });

  modelToggle.addEventListener("click", () => {
    modelHidden = !modelHidden;
    stage.classList.toggle("is-paused", modelHidden);
    brainCanvas.setAttribute("aria-hidden", String(modelHidden));
    modelToggle.setAttribute("aria-expanded", String(!modelHidden));
    modelToggle.textContent = modelHidden ? "Show model" : "Hide model";

    if (modelHidden) {
      autoRotateBeforePause = controls.autoRotate;
      controls.autoRotate = false;
      controls.enabled = false;
      if (window.gsap) {
        gsap.killTweensOf(camera.position);
        gsap.killTweensOf(controls.target);
      }
      renderer.setAnimationLoop(null);
      setOrbitAnimation(false);
      status.textContent = "3D model paused to save processing power.";
      return;
    }

    controls.enabled = true;
    controls.autoRotate = autoRotateBeforePause;
    status.textContent = "3D brain model ready.";
    renderer.setAnimationLoop(renderModel);
    setOrbitAnimation(true);
  });
}

initializeBrainViewer();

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
  document.querySelector("#organ-fact").textContent = info.fact;
  organButton.textContent = info.symbol;
  organButton.disabled = false;
  if (name === "brain") {
    organButton.setAttribute("aria-label", isDarkModeEnabled ? "Turn dark mode off" : "Turn dark mode on");
    organButton.setAttribute("aria-pressed", String(isDarkModeEnabled));
  } else if (name === "lungs") {
    organButton.setAttribute("aria-label", "Lungs symbol; no additional action yet");
    organButton.removeAttribute("aria-pressed");
  } else {
    organButton.setAttribute("aria-label", "Trigger a gentle heartbeat animation");
    organButton.removeAttribute("aria-pressed");
  }
  document.querySelector("#organ-art-label").textContent = info.system;
  document.querySelector("#organ-art").dataset.organ = name;

  if (!reducedMotion && window.anime) {
    anime.remove("#organ-symbol");
    organButton.style.removeProperty("transform");
    organButton.style.removeProperty("opacity");
    anime({
      targets: "#organ-symbol",
      scale: [0.92, 1],
      opacity: [0.75, 1],
      duration: 560,
      easing: "easeOutCubic",
      complete: () => {
        organButton.style.removeProperty("transform");
        organButton.style.removeProperty("opacity");
      }
    });
  }
}

organTabs.forEach((tab) => tab.addEventListener("click", () => selectOrgan(tab.dataset.organ)));

function animateOrganButtonPress() {
  if (window.anime) anime.remove("#organ-symbol");
  organButton.style.removeProperty("transform");
  organButton.style.removeProperty("opacity");
  organButton.classList.remove("is-pressed");
  void organButton.offsetWidth;
  organButton.classList.add("is-pressed");
}

const organButtonCooldown = 750;
let lastOrganButtonPress = -Infinity;
organButton.addEventListener("click", () => {
  const now = performance.now();
  if (now - lastOrganButtonPress < organButtonCooldown) return;
  lastOrganButtonPress = now;

  const selectedOrgan = document.querySelector("#organ-art").dataset.organ;
  if (selectedOrgan === "brain") {
    const toggleDarkMode = () => {
      isDarkModeEnabled = !isDarkModeEnabled;
      document.documentElement.classList.toggle("dark-mode", isDarkModeEnabled);
      organButton.setAttribute("aria-pressed", String(isDarkModeEnabled));
      organButton.setAttribute("aria-label", isDarkModeEnabled ? "Turn dark mode off" : "Turn dark mode on");
      heartbeatStatus.textContent = `Dark mode ${isDarkModeEnabled ? "on" : "off"}.`;
      if (!reducedMotion) animateOrganButtonPress();
    };

    if (!reducedMotion && typeof document.startViewTransition === "function") {
      document.startViewTransition(toggleDarkMode);
    } else {
      toggleDarkMode();
    }
  } else if (selectedOrgan === "heart") {
    heartbeatStatus.textContent = reducedMotion
      ? "Heartbeat animation is disabled by your reduced motion setting."
      : "A gentle heartbeat pulse.";
  } else {
    heartbeatStatus.textContent = reducedMotion
      ? "No additional lung action yet. Motion effects are disabled by your reduced motion setting."
      : "No additional lung action yet.";
  }

  if (reducedMotion) {
    return;
  }

  if (selectedOrgan !== "brain") animateOrganButtonPress();

  if (selectedOrgan === "heart") {
    document.body.classList.remove("is-heartbeat-shaking");
    void document.body.offsetWidth;
    document.body.classList.add("is-heartbeat-shaking");
  }
});

organButton.addEventListener("animationend", (event) => {
  if (event.animationName === "organ-button-press") {
    organButton.classList.remove("is-pressed");
  }
});

document.body.addEventListener("animationend", (event) => {
  if (event.animationName === "heartbeat-screen-shake") {
    document.body.classList.remove("is-heartbeat-shaking");
  }
});

if (!reducedMotion) {
  if (window.anime) {
    initializeSectionAnimations();
  }

  if (window.gsap) {
    gsap.from(".hero-copy > *", { y: 18, opacity: 0, duration: 0.9, stagger: 0.1, ease: "power3.out" });
  }
}
