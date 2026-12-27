(function () {
  const storageKey = "liquid-transition-target";
  const positionKey = "liquid-transition-position";
  const duration = 900;
  const namespace = "http://www.w3.org/2000/svg";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (reducedMotion.matches) return;

  const overlay = document.createElement("div");
  overlay.className = "liquid-transition";
  overlay.setAttribute("aria-hidden", "true");

  const svg = document.createElementNS(namespace, "svg");
  svg.setAttribute("preserveAspectRatio", "none");

  const defs = document.createElementNS(namespace, "defs");
  const filter = document.createElementNS(namespace, "filter");
  filter.setAttribute("id", "liquid-transition-filter");
  filter.setAttribute("x", "-60%");
  filter.setAttribute("y", "-60%");
  filter.setAttribute("width", "220%");
  filter.setAttribute("height", "220%");

  const turbulence = document.createElementNS(namespace, "feTurbulence");
  turbulence.setAttribute("type", "fractalNoise");
  turbulence.setAttribute("baseFrequency", "0.008 0.012");
  turbulence.setAttribute("numOctaves", "2");
  turbulence.setAttribute("seed", "4");
  turbulence.setAttribute("result", "noise");

  const displacement = document.createElementNS(namespace, "feDisplacementMap");
  displacement.setAttribute("in", "SourceGraphic");
  displacement.setAttribute("in2", "noise");
  displacement.setAttribute("scale", "0");
  displacement.setAttribute("xChannelSelector", "R");
  displacement.setAttribute("yChannelSelector", "G");

  filter.append(turbulence, displacement);
  defs.append(filter);

  const liquid = document.createElementNS(namespace, "circle");
  liquid.setAttribute("fill", "#000");
  liquid.setAttribute("filter", "url(#liquid-transition-filter)");

  svg.append(defs, liquid);
  overlay.append(svg);
  document.body.append(overlay);

  function getPosition(value) {
    if (!value) return { x: 0.5, y: 0.5 };

    const parts = value.split(",");
    const x = Number(parts[0]);
    const y = Number(parts[1]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      return { x: 0.5, y: 0.5 };
    }

    return { x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)) };
  }

  function setGeometry(position) {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const x = width * position.x;
    const y = height * position.y;
    const radius = Math.max(
      Math.hypot(x, y),
      Math.hypot(width - x, y),
      Math.hypot(x, height - y),
      Math.hypot(width - x, height - y)
    ) + 8;

    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    liquid.setAttribute("cx", String(x));
    liquid.setAttribute("cy", String(y));
    return radius;
  }

  function animate(position, entering) {
    const maxRadius = setGeometry(position);
    overlay.style.visibility = "visible";
    liquid.setAttribute("r", String(entering ? maxRadius : 0));

    return new Promise(function (resolve) {
      const start = performance.now();

      function frame(now) {
        const progress = Math.max(0, Math.min((now - start) / duration, 1));
        const eased = 1 - Math.pow(1 - progress, 3);
        const amount = entering ? 1 - eased : eased;
        liquid.setAttribute("r", String(maxRadius * amount));
        displacement.setAttribute(
          "scale",
          String(Math.round(Math.sin(progress * Math.PI) * 90))
        );

        if (progress < 1) {
          requestAnimationFrame(frame);
          return;
        }

        overlay.style.visibility = entering ? "hidden" : "visible";
        resolve();
      }

      requestAnimationFrame(frame);
    });
  }

  let target = null;
  let position = null;
  try {
    target = sessionStorage.getItem(storageKey);
    position = sessionStorage.getItem(positionKey);
    sessionStorage.removeItem(storageKey);
    sessionStorage.removeItem(positionKey);
  } catch (error) {
    // Storage can be unavailable for local files or restricted browsing contexts.
  }

  if (target === window.location.href) {
    animate(getPosition(position), true);
  }

  document.addEventListener("click", function (event) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const link = event.target instanceof Element
      ? event.target.closest("a[href]")
      : null;
    if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) {
      return;
    }

    const destination = new URL(link.href, window.location.href);
    if (
      destination.origin !== window.location.origin ||
      (destination.pathname === window.location.pathname &&
        destination.search === window.location.search)
    ) {
      return;
    }

    event.preventDefault();
    const clickPosition = `${event.clientX / window.innerWidth},${event.clientY / window.innerHeight}`;

    try {
      sessionStorage.setItem(storageKey, destination.href);
      sessionStorage.setItem(positionKey, clickPosition);
    } catch (error) {
      window.location.assign(destination.href);
      return;
    }

    animate(getPosition(clickPosition), false).then(function () {
      window.location.assign(destination.href);
    });
  });
})();
