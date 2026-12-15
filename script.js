const heartLayer = document.querySelector(".falling-hearts");
const heartBurst = document.querySelector(".heart-burst");
const invitationCard = document.querySelector(".invitation-card");
const openButton = document.querySelector(".open-button");
const openSound = new Audio("assets/piano.mp3");
const launchPage = document.querySelector(".invitation-page");
const openedInvitation = document.querySelector(".invitation-document");
const maroonHeartLayer = document.querySelector(".maroon-falling-hearts");
const heartStyles = [
  { character: "♥", color: "#f0d8c8" },
  { character: "♥", color: "#c89c42" },
  { character: "♥", color: "#a94b52" },
  { character: "♥", color: "#e5aa9a" },
];

openButton.addEventListener("click", () => {
  if (openButton.disabled) {
    return;
  }

  openSound.currentTime = 0;
  openSound.play().catch(() => {
    // Browsers may block playback; the invitation animation should continue.
  });

  const cardBounds = invitationCard.getBoundingClientRect();
  const centerX = cardBounds.left + cardBounds.width / 2;
  const centerY = cardBounds.top + cardBounds.height / 2;
  const heartCount = 42;
  const maxDistance = Math.min(420, Math.max(window.innerWidth, window.innerHeight) * 0.35);

  openButton.disabled = true;
  invitationCard.inert = true;
  invitationCard.setAttribute("aria-hidden", "true");
  launchPage.classList.add("is-opening");
  invitationCard.addEventListener("animationend", function showInvitation(event) {
    if (event.target !== invitationCard || event.animationName !== "card-exit") {
      return;
    }

    invitationCard.removeEventListener("animationend", showInvitation);
    launchPage.hidden = true;
    document.body.classList.add("invitation-open");
    openedInvitation.hidden = false;
    openedInvitation.querySelector("#document-title").focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "auto" });
    startSlowInvitationScroll();
  });
  invitationCard.classList.add("is-opening");

  for (let index = 0; index < heartCount; index += 1) {
    const heart = document.createElement("span");
    const style = heartStyles[Math.floor(Math.random() * heartStyles.length)];
    const angle = (index / heartCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.24;
    const distance = 110 + Math.random() * maxDistance;

    heart.className = "burst-heart";
    heart.textContent = style.character;
    heart.style.setProperty("--start-x", `${centerX}px`);
    heart.style.setProperty("--start-y", `${centerY}px`);
    heart.style.setProperty("--heart-color", style.color);
    heart.style.setProperty("--size", `${9 + Math.random() * 12}px`);
    heart.style.setProperty("--burst-x", `${Math.cos(angle) * distance}px`);
    heart.style.setProperty("--burst-y", `${Math.sin(angle) * distance}px`);
    heart.style.setProperty("--burst-rotation", `${Math.random() * 180 - 90}deg`);
    heart.style.setProperty("--delay", `${Math.random() * 0.14}s`);
    heart.addEventListener("animationend", () => heart.remove(), { once: true });
    heartBurst.append(heart);
  }
});

function startSlowInvitationScroll() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  let frameId = 0;
  let startTime = 0;
  let stopped = false;
  const duration = 90000;
  const startPosition = window.scrollY;

  const stopScroll = () => {
    if (stopped) {
      return;
    }

    stopped = true;
    cancelAnimationFrame(frameId);
  };

  ["wheel", "touchstart", "pointerdown", "keydown"].forEach((eventName) => {
    window.addEventListener(eventName, stopScroll, { once: true, passive: true });
  });

  const scrollStep = (timestamp) => {
    if (stopped) {
      return;
    }

    if (!startTime) {
      startTime = timestamp;
    }

    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const elapsed = timestamp - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = 1 - Math.pow(1 - progress, 2);

    window.scrollTo({
      top: startPosition + (maxScroll - startPosition) * easedProgress,
      behavior: "auto",
    });

    if (progress < 1) {
      frameId = requestAnimationFrame(scrollStep);
    }
  };

  window.setTimeout(() => {
    frameId = requestAnimationFrame(scrollStep);
  }, 900);
}

const eventStart = new Date(2026, 11, 23, 11, 0, 0);
const countdownParts = {
  days: document.querySelector('[data-count="days"]'),
  hours: document.querySelector('[data-count="hours"]'),
  minutes: document.querySelector('[data-count="minutes"]'),
  seconds: document.querySelector('[data-count="seconds"]'),
};

function updateCountdown() {
  const remainingSeconds = Math.max(0, Math.floor((eventStart.getTime() - Date.now()) / 1000));
  const days = Math.floor(remainingSeconds / 86400);
  const hours = Math.floor((remainingSeconds % 86400) / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;

  countdownParts.days.textContent = String(days);
  countdownParts.hours.textContent = String(hours).padStart(2, "0");
  countdownParts.minutes.textContent = String(minutes).padStart(2, "0");
  countdownParts.seconds.textContent = String(seconds).padStart(2, "0");
}

updateCountdown();
window.setInterval(updateCountdown, 1000);

document.querySelector("[data-calendar-link]").addEventListener("click", (event) => {
  event.preventDefault();
  const start = eventStart.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = new Date(eventStart.getTime() + 2 * 60 * 60 * 1000)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
  const calendar = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Vipin and Reshmi//Engagement//EN",
    "BEGIN:VEVENT",
    `DTSTART:${start}`,
    `DTEND:${end}`,
    "SUMMARY:Vipin and Reshmi - Engagement",
    "LOCATION:Railway Community Hall, Kerala, India",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const file = new Blob([calendar], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const download = document.createElement("a");

  download.href = url;
  download.download = "vipin-reshmi-engagement.ics";
  download.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
});

function addFallingHearts(layer, count) {
  for (let index = 0; index < count; index += 1) {
    const heart = document.createElement("span");
    const style = heartStyles[Math.floor(Math.random() * heartStyles.length)];
    const duration = 8 + Math.random() * 8;

    heart.className = "falling-heart";
    heart.textContent = style.character;
    heart.setAttribute("aria-hidden", "true");
    heart.style.setProperty("--left", `${Math.random() * 100}%`);
    heart.style.setProperty("--heart-color", style.color);
    heart.style.setProperty("--size", `${12 + Math.random() * 8}px`);
    heart.style.setProperty("--opacity", `${0.5 + Math.random() * 0.35}`);
    heart.style.setProperty("--duration", `${duration}s`);
    heart.style.setProperty("--delay", `${-Math.random() * duration}s`);
    heart.style.setProperty("--drift", `${Math.random() * 100 - 50}px`);
    heart.style.setProperty("--rotation", `${Math.random() * 100 - 50}deg`);

    layer.append(heart);
  }
}

addFallingHearts(heartLayer, 30);
addFallingHearts(maroonHeartLayer, 30);
