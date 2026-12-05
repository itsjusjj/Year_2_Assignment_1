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

function initializeBrainViewer() {
  const stage = document.querySelector("#brain-viewer");
  const status = document.querySelector("#brain-status-text");
  const resetButton = document.querySelector("#brain-reset");
  const setError = (message, error) => {
    stage.classList.add("has-error");
    status.textContent = message;
    if (error) console.error("Brain 3D viewer:", error);
  };

  if (!window.THREE?.FBXLoader || !window.THREE?.OrbitControls) {
    setError("The 3D viewer libraries could not load. Check your connection and reload.");
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: document.querySelector("#brain-canvas"),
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
  });

  const resizeViewer = () => {
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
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

      const meshes = [];
      brain.traverse((object) => {
        if (object.isMesh) meshes.push(object);
      });
      if (!meshes.length) {
        setError("The brain model file does not contain any displayable geometry.");
        return;
      }

      const pointMaterial = new THREE.PointsMaterial({
        color: 0xc77668,
        size: 1.5,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.88,
        depthWrite: false
      });
      meshes.forEach((mesh) => {
        const points = new THREE.Points(mesh.geometry, pointMaterial.clone());
        points.position.copy(mesh.position);
        points.quaternion.copy(mesh.quaternion);
        points.scale.copy(mesh.scale);
        mesh.parent.add(points);
        mesh.visible = false;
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
      stage.classList.add("is-ready");
      status.textContent = "3D brain model ready.";
      renderer.setAnimationLoop(() => {
        controls.update();
        renderer.render(scene, camera);
      });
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
    controls.reset();
    controls.autoRotate = !reducedMotion;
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
      targets: ".viewer-orbit.orbit-two",
      rotate: "1turn",
      duration: 50000,
      loop: true,
      easing: "linear"
    });
  }

  if (window.gsap) {
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    gsap.from(".hero-copy > *", { y: 22, opacity: 0, duration: 0.8, stagger: 0.12, ease: "power2.out" });
    gsap.from(".brain-viewer", { y: 24, opacity: 0, duration: 1, delay: 0.2, ease: "power2.out" });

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
