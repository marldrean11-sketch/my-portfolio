const themeToggle = document.querySelector("#theme-toggle");
const motionToggle = document.querySelector("#motion-toggle");
const motionStatus = document.querySelector("#motion-status");
const constellation = document.querySelector("#constellation-field");
const root = document.documentElement;
const year = document.querySelector("#year");
const context = constellation?.getContext("2d", { alpha: true });
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let paused = reducedMotion.matches;
let animationFrame = 0;
let lastFrame = 0;
let width = 0;
let height = 0;
let scale = 1;
let pointer = { x: -1000, y: -1000 };

function readSavedTheme() {
  try {
    return localStorage.getItem("portfolio-theme");
  } catch {
    return null;
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem("portfolio-theme", theme);
  } catch {
    // Theme switching still works for this visit when storage is unavailable.
  }
}

function palette() {
  if (root.dataset.theme === "dark") {
    return {
      jade: "#53edc2",
      amber: "#ffc36a",
      line: "rgba(83, 237, 194, 0.17)",
      glow: "rgba(83, 237, 194, 0.28)",
    };
  }
  return {
    jade: "#087e67",
    amber: "#a86628",
    line: "rgba(8, 126, 103, 0.13)",
    glow: "rgba(8, 126, 103, 0.2)",
  };
}

function drawConstellation(now = 0) {
  if (!context || !constellation) return;
  context.clearRect(0, 0, width, height);

  const colors = palette();
  const gap = width < 600 ? 38 : 46;
  const columns = Math.ceil(width / gap) + 1;
  const rows = Math.ceil(height / gap) + 1;
  const time = paused ? 0 : now * 0.0002;
  const pointerRadius = width < 600 ? 105 : 145;
  const nodes = [];

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const seed = column * 12.9898 + row * 78.233;
      const jitterX = Math.sin(seed) * 8;
      const jitterY = Math.cos(seed * 0.7) * 8;
      const drift = paused ? 0 : Math.sin(time + seed * 0.03) * 2.2;
      let x = column * gap + jitterX + drift;
      let y = row * gap + jitterY + (paused ? 0 : Math.cos(time + seed) * 2.2);
      const dx = x - pointer.x;
      const dy = y - pointer.y;
      const distance = Math.hypot(dx, dy);
      const influence = Math.max(0, 1 - distance / pointerRadius);

      if (influence > 0) {
        x += (dx / (distance || 1)) * influence * 8;
        y += (dy / (distance || 1)) * influence * 8;
      }

      const spark = Math.abs(Math.sin(seed * 2.1)) > 0.975;
      const radius = 1.15 + influence * 1.5 + (spark ? 0.75 : 0);
      nodes.push({ x, y, radius, influence, spark });
    }
  }

  context.lineWidth = 0.7;
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const node = nodes[row * columns + column];
      if (!node || node.influence < 0.08) continue;
      for (const neighborIndex of [row * columns + column + 1, (row + 1) * columns + column]) {
        const neighbor = nodes[neighborIndex];
        if (!neighbor) continue;
        context.globalAlpha = Math.min(0.34, (node.influence + neighbor.influence) * 0.19);
        context.strokeStyle = colors.line;
        context.beginPath();
        context.moveTo(node.x, node.y);
        context.lineTo(neighbor.x, neighbor.y);
        context.stroke();
      }
    }
  }

  for (const node of nodes) {
    const nearPointer = node.influence > 0.02;
    context.globalAlpha = node.spark ? 0.58 : nearPointer ? 0.46 : 0.2;
    context.fillStyle = node.spark ? colors.amber : colors.jade;
    if (nearPointer || node.spark) {
      context.shadowBlur = node.spark ? 7 : 10 * node.influence;
      context.shadowColor = node.spark ? colors.amber : colors.glow;
    }
    context.beginPath();
    context.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
  }
  context.globalAlpha = 1;
}

function resizeConstellation() {
  if (!constellation || !context) return;
  scale = Math.min(window.devicePixelRatio || 1, 1.5);
  width = window.innerWidth;
  height = window.innerHeight;
  constellation.width = Math.round(width * scale);
  constellation.height = Math.round(height * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  drawConstellation(performance.now());
}

function animate(now) {
  animationFrame = 0;
  if (paused || document.hidden) return;
  if (now - lastFrame >= 32) {
    drawConstellation(now);
    lastFrame = now;
  }
  animationFrame = window.requestAnimationFrame(animate);
}

function setMotionPaused(nextPaused, announce = true) {
  paused = nextPaused;
  if (animationFrame) window.cancelAnimationFrame(animationFrame);
  animationFrame = 0;
  motionToggle?.setAttribute("aria-pressed", String(paused));
  motionToggle?.setAttribute(
    "aria-label",
    `${paused ? "Resume" : "Pause"} background animation`,
  );
  motionToggle?.setAttribute(
    "title",
    `${paused ? "Resume" : "Pause"} background animation`,
  );
  const state = paused ? "paused" : "running";
  if (motionStatus && announce) motionStatus.textContent = `Animated background is ${state}.`;
  const icon = motionToggle?.querySelector("span");
  if (icon) icon.textContent = paused ? "▶" : "Ⅱ";
  drawConstellation(performance.now());
  if (!paused && !document.hidden) animationFrame = window.requestAnimationFrame(animate);
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  root.dataset.theme = isDark ? "dark" : "light";
  themeToggle?.setAttribute(
    "aria-label",
    `Switch to ${isDark ? "light" : "dark"} theme`,
  );
  const icon = themeToggle?.querySelector("span");
  if (icon) icon.textContent = isDark ? "☼" : "◐";
  document.querySelector('meta[name="theme-color"]')?.setAttribute(
    "content",
    isDark ? "#08131d" : "#f4f7f5",
  );
  drawConstellation(performance.now());
}

applyTheme(readSavedTheme() || "light");
resizeConstellation();
setMotionPaused(paused, false);

themeToggle?.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  saveTheme(nextTheme);
});

motionToggle?.addEventListener("click", () => setMotionPaused(!paused));
window.addEventListener("resize", resizeConstellation, { passive: true });
window.addEventListener(
  "pointermove",
  (event) => {
    pointer = { x: event.clientX, y: event.clientY };
  },
  { passive: true },
);

document.addEventListener("visibilitychange", () => {
  if (document.hidden && animationFrame) {
    window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
  } else if (!document.hidden && !paused) {
    animationFrame = window.requestAnimationFrame(animate);
  }
});

reducedMotion.addEventListener("change", (event) => {
  if (event.matches) setMotionPaused(true);
});

if (year) year.textContent = String(new Date().getFullYear());
