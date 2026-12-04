// Accepted passwords (her birthday: 5th December 2005).
// Edit this list anytime if you'd like to use a different secret word or date format.
const VALID_PASSWORDS = [
  "05122005",
  "05/12/2005",
  "05-12-2005",
  "5122005",
  "5/12/2005",
  "5-12-2005"
];

const SESSION_KEY = "bday_unlocked_05122005";
const INTRO_PHOTOS = Array.from(
  { length: 12 },
  (_, index) => `photos/intro/intro-${String(index + 1).padStart(2, "0")}.jpg`
);

const openingEl = document.getElementById("opening");
const openingPhotosEl = document.getElementById("opening-photos");
const cakeCountdownEl = document.getElementById("cake-countdown");
const countdownNumberEl = document.getElementById("countdown-number");
const candleFlameEl = document.getElementById("candle-flame");
const videoScreenEl = document.getElementById("video-screen");
const introVideoEl = document.getElementById("intro-video");
const gateEl = document.getElementById("gate");
const celebrationEl = document.getElementById("celebration");
const sitePhotoRailsEl = document.getElementById("site-photo-rails");
const formEl = document.getElementById("password-form");
const inputEl = document.getElementById("password-input");
const errorEl = document.getElementById("gate-error");
const toggleVisBtn = document.getElementById("toggle-visibility");
const lockBtn = document.getElementById("lock-btn");
const secretHeartBtn = document.getElementById("secret-heart");
const secretDialogEl = document.getElementById("secret-dialog");
const secretCloseBtn = document.getElementById("secret-close");
const secretCardEl = secretDialogEl.querySelector(".secret-card");
const secretFormEl = document.getElementById("secret-form");
const favoritePersonInputEl = document.getElementById("favorite-person");
const secretVideoWrapEl = document.getElementById("secret-video-wrap");
const secretVideoEl = document.getElementById("secret-video");
const secretVideoErrorEl = document.getElementById("secret-video-error");
const wishVideoTriggerBtn = document.getElementById("wish-video-trigger");
const wishVideoDialogEl = document.getElementById("wish-video-dialog");
const wishVideoCloseBtn = document.getElementById("wish-video-close");
const wishVideoEl = document.getElementById("wish-video");
const wishVideoErrorEl = document.getElementById("wish-video-error");

// Photo data for the lightbox
const photoCards = Array.from(document.querySelectorAll(".photo-card"));
const lightboxEl = document.getElementById("lightbox");
const lbImg = document.getElementById("lb-img");
const lbClose = document.getElementById("lb-close");
const lbPrev = document.getElementById("lb-prev");
const lbNext = document.getElementById("lb-next");
let currentPhotoIndex = 0;
let heartLetterInitialized = false;
let bubblesRafId = null;
let bubblesResizeBound = false;
let bubblesInputBound = false;
let activeBubbles = [];
let popBursts = [];
let openingPhotoSwapInterval = null;
let openingPhotoSwapTimeout = null;

function initOpeningPhotos() {
  const photoSlots = Array.from({ length: 6 }, (_, index) => {
    const photo = document.createElement("img");
    photo.className = "opening-photo";
    photo.alt = "";
    photo.decoding = "async";
    photo.src = INTRO_PHOTOS[index];
    photo.style.setProperty("--photo-delay", `${index * -0.8}s`);
    openingPhotosEl.appendChild(photo);
    return photo;
  });

  openingPhotosEl.hidden = false;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  let photoOffset = photoSlots.length;
  openingPhotoSwapInterval = window.setInterval(() => {
    photoSlots.forEach((photo) => photo.classList.add("is-changing"));
    openingPhotoSwapTimeout = window.setTimeout(() => {
      photoSlots.forEach((photo, index) => {
        photo.src = INTRO_PHOTOS[(photoOffset + index) % INTRO_PHOTOS.length];
        photo.classList.remove("is-changing");
      });
      photoOffset = (photoOffset + photoSlots.length) % INTRO_PHOTOS.length;
      openingPhotoSwapTimeout = null;
    }, 450);
  }, 3500);
}

function stopOpeningPhotos() {
  if (openingPhotoSwapInterval !== null) {
    window.clearInterval(openingPhotoSwapInterval);
    openingPhotoSwapInterval = null;
  }
  if (openingPhotoSwapTimeout !== null) {
    window.clearTimeout(openingPhotoSwapTimeout);
    openingPhotoSwapTimeout = null;
  }
  openingPhotosEl.hidden = true;
}

function initSitePhotoRails() {
  if (sitePhotoRailsEl.childElementCount > 0) return;

  const fragment = document.createDocumentFragment();
  INTRO_PHOTOS.forEach((source, index) => {
    const photo = document.createElement("button");
    const image = document.createElement("img");
    const side = index % 2 === 0 ? "left" : "right";
    const verticalSlot = Math.floor(index / 2);
    photo.type = "button";
    photo.className = `site-side-photo site-side-photo-${side}`;
    photo.setAttribute("aria-label", `Enlarge birthday photo ${index + 1}`);
    image.src = source;
    image.alt = `Birthday photo ${index + 1}`;
    image.loading = "lazy";
    image.decoding = "async";
    photo.appendChild(image);
    photo.style.top = `${3 + verticalSlot * 17}%`;
    photo.style.setProperty("--photo-delay", `${index * -0.55}s`);
    photo.style.setProperty("--photo-tilt", `${index % 2 === 0 ? -6 : 6}deg`);
    photo.addEventListener("click", () => openLightbox(photoCards.length + index));
    fragment.appendChild(photo);
  });

  sitePhotoRailsEl.appendChild(fragment);
}

function startCountdown() {
  initOpeningPhotos();
  let countdown = 10;
  const countdownTimer = window.setInterval(() => {
    if (countdown > 1) {
      countdown -= 1;
      countdownNumberEl.textContent = String(countdown);
      return;
    }

    window.clearInterval(countdownTimer);
    candleFlameEl.classList.add("blown-out");
    window.setTimeout(() => {
      stopOpeningPhotos();
      cakeCountdownEl.hidden = true;
      videoScreenEl.hidden = false;
      const playAttempt = introVideoEl.play();
      if (playAttempt) {
        playAttempt.catch((error) => {
          console.error("The intro video could not autoplay:", error);
        });
      }
    }, 900);
  }, 1000);
}

function finishIntro() {
  openingEl.hidden = true;
  if (sessionStorage.getItem(SESSION_KEY) === "true") {
    unlockPage(false);
    return;
  }

  gateEl.hidden = false;
  inputEl.focus();
}

introVideoEl.addEventListener("ended", finishIntro);
introVideoEl.addEventListener("error", finishIntro);

function normalizePassword(value) {
  return value.trim().toLowerCase().replace(/\s+/g, "");
}

function unlockPage(withConfetti = true) {
  openingEl.hidden = true;
  gateEl.hidden = true;
  celebrationEl.hidden = false;
  initSitePhotoRails();
  sessionStorage.setItem(SESSION_KEY, "true");
  window.scrollTo({ top: 0, behavior: "instant" });
  initHeartLetterExperience();
  startMagicBubbles();
  if (withConfetti) {
    launchSoftConfetti();
  }
}

function lockPage() {
  sessionStorage.removeItem(SESSION_KEY);
  stopMagicBubbles();
  celebrationEl.hidden = true;
  openingEl.hidden = true;
  gateEl.hidden = false;
  inputEl.value = "";
  errorEl.textContent = "";
  inputEl.focus();
}

// Keep unlocked on refresh during the same browser tab session
if (sessionStorage.getItem(SESSION_KEY) === "true") {
  openingEl.hidden = true;
  unlockPage(false);
} else {
  startCountdown();
}

toggleVisBtn.addEventListener("click", () => {
  const isHidden = inputEl.type === "password";
  inputEl.type = isHidden ? "text" : "password";
  toggleVisBtn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  inputEl.focus();
});

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  const entered = normalizePassword(inputEl.value);

  if (VALID_PASSWORDS.includes(entered)) {
    errorEl.textContent = "";
    unlockPage(true);
    return;
  }

  errorEl.textContent = "Not quite — hint: her birthday (DDMMYYYY)";
  formEl.classList.remove("shake");
  void formEl.offsetWidth; // trigger reflow to replay shake
  formEl.classList.add("shake");
  inputEl.select();
});

lockBtn.addEventListener("click", lockPage);

function openSecretDialog() {
  secretDialogEl.hidden = false;
  document.body.style.overflow = "hidden";
  favoritePersonInputEl.focus();
}

function closeSecretDialog() {
  secretDialogEl.hidden = true;
  document.body.style.overflow = "";
  secretFormEl.hidden = false;
  secretVideoWrapEl.hidden = true;
  secretCardEl.classList.remove("video-open");
  favoritePersonInputEl.value = "";
  secretVideoErrorEl.textContent = "";
  secretVideoEl.pause();
  secretVideoEl.currentTime = 0;
  secretHeartBtn.focus();
}

secretHeartBtn.addEventListener("click", openSecretDialog);
secretCloseBtn.addEventListener("click", closeSecretDialog);

secretFormEl.addEventListener("submit", (event) => {
  event.preventDefault();
  secretFormEl.hidden = true;
  secretVideoWrapEl.hidden = false;
  secretCardEl.classList.add("video-open");
  secretVideoEl.load();
});

secretVideoEl.addEventListener("error", () => {
  secretVideoErrorEl.textContent = "Could not load secret-.mp4. Check that the video is in the project folder.";
});

secretDialogEl.addEventListener("click", (event) => {
  if (event.target === secretDialogEl) {
    closeSecretDialog();
  }
});

function openWishVideoDialog() {
  wishVideoDialogEl.hidden = false;
  document.body.style.overflow = "hidden";
  wishVideoCloseBtn.focus();
  wishVideoEl.load();
}

function closeWishVideoDialog() {
  wishVideoDialogEl.hidden = true;
  document.body.style.overflow = "";
  wishVideoEl.pause();
  wishVideoEl.currentTime = 0;
  wishVideoTriggerBtn.focus();
}

wishVideoTriggerBtn.addEventListener("click", openWishVideoDialog);
wishVideoCloseBtn.addEventListener("click", closeWishVideoDialog);
wishVideoEl.addEventListener("error", () => {
  wishVideoErrorEl.textContent = "Could not load fnd.mp4. Check that the video is in the project folder.";
});
wishVideoDialogEl.addEventListener("click", (event) => {
  if (event.target === wishVideoDialogEl) {
    closeWishVideoDialog();
  }
});

// ---------- Lightbox ----------
function getLightboxPhotos() {
  return [
    ...photoCards.map((card) => card.querySelector("img")),
    ...sitePhotoRailsEl.querySelectorAll(".site-side-photo img")
  ];
}

function openLightbox(index) {
  const photos = getLightboxPhotos();
  currentPhotoIndex = (index + photos.length) % photos.length;
  const img = photos[currentPhotoIndex];
  lbImg.src = img.src;
  lbImg.alt = img.alt;
  lightboxEl.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightboxEl.hidden = true;
  document.body.style.overflow = "";
}

photoCards.forEach((card, index) => {
  card.addEventListener("click", () => openLightbox(index));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openLightbox(index);
    }
  });
});

lbClose.addEventListener("click", closeLightbox);
lbPrev.addEventListener("click", () => openLightbox(currentPhotoIndex - 1));
lbNext.addEventListener("click", () => openLightbox(currentPhotoIndex + 1));

lightboxEl.addEventListener("click", (e) => {
  if (e.target === lightboxEl) {
    closeLightbox();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !wishVideoDialogEl.hidden) {
    closeWishVideoDialog();
    return;
  }
  if (e.key === "Escape" && !secretDialogEl.hidden) {
    closeSecretDialog();
    return;
  }
  if (lightboxEl.hidden) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") openLightbox(currentPhotoIndex - 1);
  if (e.key === "ArrowRight") openLightbox(currentPhotoIndex + 1);
});

// ---------- Gentle Confetti ----------
function launchSoftConfetti() {
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ["#b85c5c", "#e4b4a8", "#d8a45c", "#8ca894", "#f0d9c8"];
  const pieces = Array.from({ length: 70 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 140,
    w: 6 + Math.random() * 6,
    h: 8 + Math.random() * 6,
    vx: (Math.random() - 0.5) * 2.2,
    vy: 2.2 + Math.random() * 2.5,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.12,
    color: colors[Math.floor(Math.random() * colors.length)],
    alpha: 1
  }));

  let frame = 0;
  function tick() {
    frame++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let active = false;

    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;
      if (frame > 110) {
        p.alpha = Math.max(0, p.alpha - 0.015);
      }
      if (p.alpha > 0 && p.y < canvas.height + 30) {
        active = true;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
    }

    if (active) {
      requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  requestAnimationFrame(tick);
}

// ---------- Emotional Letter & Final Screen Animations ----------
function populateAmbientLayer(container, heartCount, sparkleCount) {
  if (!container) return;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < heartCount; i++) {
    const heart = document.createElement("span");
    heart.className = "floating-heart";
    heart.textContent = i % 3 === 0 ? "♥" : "♡";
    heart.style.left = `${(6 + Math.random() * 88).toFixed(1)}%`;
    heart.style.fontSize = `${(12 + Math.random() * 14).toFixed(0)}px`;
    heart.style.setProperty("--dur", `${(12 + Math.random() * 9).toFixed(1)}s`);
    heart.style.setProperty("--delay", `${(-Math.random() * 14).toFixed(1)}s`);
    heart.style.setProperty("--drift", `${((Math.random() - 0.5) * 44).toFixed(0)}px`);
    heart.style.setProperty("--opacity", (0.28 + Math.random() * 0.25).toFixed(2));
    fragment.appendChild(heart);
  }

  for (let i = 0; i < sparkleCount; i++) {
    const sparkle = document.createElement("span");
    sparkle.className = "tiny-sparkle";
    sparkle.textContent = i % 2 === 0 ? "✦" : "·";
    sparkle.style.left = `${(4 + Math.random() * 92).toFixed(1)}%`;
    sparkle.style.top = `${(5 + Math.random() * 90).toFixed(1)}%`;
    sparkle.style.fontSize = `${(9 + Math.random() * 10).toFixed(0)}px`;
    sparkle.style.setProperty("--dur", `${(3.2 + Math.random() * 3.5).toFixed(1)}s`);
    sparkle.style.setProperty("--delay", `${(-Math.random() * 4).toFixed(1)}s`);
    fragment.appendChild(sparkle);
  }

  container.appendChild(fragment);
}

function initHeartLetterExperience() {
  if (heartLetterInitialized) return;
  heartLetterInitialized = true;

  populateAmbientLayer(document.getElementById("heart-ambient"), 14, 22);
  populateAmbientLayer(document.getElementById("final-ambient"), 10, 20);

  const revealTargets = Array.from(document.querySelectorAll(".reveal-on-scroll"));
  const finalSection = document.getElementById("final-tribute");

  if (!("IntersectionObserver" in window)) {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
    if (finalSection) finalSection.classList.add("is-visible");
    return;
  }

  celebrationEl.classList.add("js-reveal");

  let batchIndex = 0;
  let batchTimer = null;
  const pendingTimers = new WeakMap();

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const target = entry.target;
        const existingTimer = pendingTimers.get(target);
        if (existingTimer) {
          clearTimeout(existingTimer);
          pendingTimers.delete(target);
        }

        if (!entry.isIntersecting) {
          target.classList.remove("is-visible");
          if (entry.boundingClientRect.top < 0) {
            target.classList.add("is-above");
          } else {
            target.classList.remove("is-above");
          }
          return;
        }

        target.classList.remove("is-above");

        if (target.id === "final-tribute") {
          target.classList.add("is-visible");
          return;
        }

        const delay = Math.min(batchIndex * 45, 180);
        batchIndex++;
        clearTimeout(batchTimer);
        batchTimer = setTimeout(() => {
          batchIndex = 0;
        }, 160);

        const timerId = setTimeout(() => {
          target.classList.add("is-visible");
          pendingTimers.delete(target);
        }, delay);
        pendingTimers.set(target, timerId);
      });
    },
    { threshold: 0.08, rootMargin: "-3% 0px -5% 0px" }
  );

  revealTargets.forEach((el) => observer.observe(el));
  if (finalSection) observer.observe(finalSection);
}

// ---------- Magical Top-to-Bottom Falling Bubbles ----------
function stopMagicBubbles() {
  if (bubblesRafId !== null) {
    cancelAnimationFrame(bubblesRafId);
    bubblesRafId = null;
  }
  activeBubbles = [];
  popBursts = [];
  document.body.style.cursor = "";
  const canvas = document.getElementById("magic-bubbles");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

function startMagicBubbles() {
  const canvas = document.getElementById("magic-bubbles");
  if (!canvas) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  if (bubblesRafId !== null) return;

  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  if (!bubblesResizeBound) {
    window.addEventListener("resize", resize);
    bubblesResizeBound = true;
  }

  const palettes = [
    { rim: "rgba(214, 122, 147, 0.44)", fill: "rgba(247, 220, 227, 0.14)" }, // blush
    { rim: "rgba(157, 130, 196, 0.44)", fill: "rgba(235, 225, 246, 0.14)" }, // lavender
    { rim: "rgba(216, 164, 122, 0.40)", fill: "rgba(255, 243, 228, 0.12)" }, // warm cream gold
    { rim: "rgba(232, 180, 198, 0.48)", fill: "rgba(255, 250, 245, 0.12)" }  // pearl rose
  ];

  const count = width < 640 ? 22 : 34;

  function createBubble(randomY) {
    const r = 8 + Math.random() * 24;
    const palette = palettes[Math.floor(Math.random() * palettes.length)];
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -r * 2 - Math.random() * 80,
      r,
      speed: 0.42 + Math.random() * 0.72,
      swayAmp: 0.25 + Math.random() * 0.55,
      swayFreq: 0.008 + Math.random() * 0.014,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.58 + Math.random() * 0.34,
      palette
    };
  }

  activeBubbles = Array.from({ length: count }, () => createBubble(true));
  popBursts = [];

  function findBubbleAt(clientX, clientY) {
    for (let i = activeBubbles.length - 1; i >= 0; i--) {
      const b = activeBubbles[i];
      if (Math.hypot(clientX - b.x, clientY - b.y) <= b.r + 8) {
        return i;
      }
    }
    return -1;
  }

  function spawnPopBurst(b) {
    const droplets = Array.from({ length: 10 }, (_, idx) => {
      const angle = (Math.PI * 2 * idx) / 10 + (Math.random() - 0.5) * 0.35;
      const spd = 1.4 + Math.random() * 2.2;
      return {
        x: b.x + Math.cos(angle) * (b.r * 0.55),
        y: b.y + Math.sin(angle) * (b.r * 0.55),
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 0.4,
        size: 1.8 + Math.random() * 2.4
      };
    });

    popBursts.push({
      x: b.x,
      y: b.y,
      textY: b.y - b.r * 0.8,
      textAlpha: 1,
      r: b.r,
      maxR: b.r * 1.9,
      alpha: 0.85,
      color: b.palette.rim,
      droplets
    });
  }

  if (!bubblesInputBound) {
    document.addEventListener("click", (e) => {
      if (bubblesRafId === null || celebrationEl.hidden || !lightboxEl.hidden) return;
      const idx = findBubbleAt(e.clientX, e.clientY);
      if (idx !== -1) {
        const popped = activeBubbles[idx];
        spawnPopBurst(popped);
        activeBubbles[idx] = createBubble(false);
      }
    });

    document.addEventListener("mousemove", (e) => {
      if (bubblesRafId === null || celebrationEl.hidden || !lightboxEl.hidden) return;
      if (e.target && e.target.closest("button, a, input, .photo-card")) {
        document.body.style.cursor = "";
        return;
      }
      const idx = findBubbleAt(e.clientX, e.clientY);
      document.body.style.cursor = idx !== -1 ? "pointer" : "";
    });

    bubblesInputBound = true;
  }

  function drawBubble(b) {
    ctx.save();
    ctx.globalAlpha = b.alpha;

    // Soft translucent interior gradient
    const grad = ctx.createRadialGradient(
      b.x - b.r * 0.3,
      b.y - b.r * 0.3,
      b.r * 0.1,
      b.x,
      b.y,
      b.r
    );
    grad.addColorStop(0, "rgba(255, 255, 255, 0.32)");
    grad.addColorStop(0.55, b.palette.fill);
    grad.addColorStop(1, b.palette.rim);

    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Crisp airy rim
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = b.palette.rim;
    ctx.stroke();

    // Tiny glossy highlight dot
    ctx.beginPath();
    ctx.arc(b.x - b.r * 0.34, b.y - b.r * 0.34, Math.max(1.4, b.r * 0.15), 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    ctx.fill();

    ctx.restore();
  }

  function drawPopBursts() {
    for (let i = popBursts.length - 1; i >= 0; i--) {
      const burst = popBursts[i];
      burst.r += (burst.maxR - burst.r) * 0.22;
      burst.alpha -= 0.045;
      burst.textAlpha -= 0.018;
      burst.textY -= 0.45;

      if (burst.alpha <= 0 && burst.textAlpha <= 0) {
        popBursts.splice(i, 1);
        continue;
      }

      ctx.save();
      if (burst.alpha > 0) {
        ctx.globalAlpha = burst.alpha;
        ctx.beginPath();
        ctx.arc(burst.x, burst.y, burst.r, 0, Math.PI * 2);
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = burst.color;
        ctx.stroke();

        ctx.fillStyle = burst.color;
        for (const d of burst.droplets) {
          d.x += d.vx;
          d.y += d.vy;
          d.vy += 0.05;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (burst.textAlpha > 0) {
        ctx.globalAlpha = burst.textAlpha;
        ctx.font = "600 18px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#fff8f1";
        ctx.shadowColor = "rgba(77, 36, 61, 0.9)";
        ctx.shadowBlur = 8;
        ctx.fillText("I love you", burst.x, burst.textY);
      }
      ctx.restore();
    }
  }

  let tickCount = 0;
  function frame() {
    tickCount++;
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < activeBubbles.length; i++) {
      const b = activeBubbles[i];
      b.y += b.speed;
      b.x += Math.sin(tickCount * b.swayFreq + b.phase) * b.swayAmp;

      if (b.y - b.r > height + 10) {
        activeBubbles[i] = createBubble(false);
      }

      drawBubble(activeBubbles[i]);
    }

    drawPopBursts();

    bubblesRafId = requestAnimationFrame(frame);
  }

  bubblesRafId = requestAnimationFrame(frame);
}
