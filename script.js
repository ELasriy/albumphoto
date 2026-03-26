const introScene = document.getElementById("introScene");
const bookScene = document.getElementById("bookScene");
const closedBook = document.getElementById("closedBook");
const openBook = document.getElementById("openBook");

const summarySpread = document.getElementById("summarySpread");
const startReadingBtn = document.getElementById("startReadingBtn");
const backSummaryBtn = document.getElementById("backSummaryBtn");
const returnSummaryBtn = document.getElementById("returnSummaryBtn");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const pageIndicator = document.getElementById("pageIndicator");

const soundIntro = document.getElementById("soundIntro");
const soundFlip = document.getElementById("soundFlip");
const soundTyping = document.getElementById("soundTyping");
const soundAmbient = document.getElementById("soundAmbient");

const spreads = [
  document.getElementById("spread1"),
  document.getElementById("spread2"),
  document.getElementById("spread3"),
  document.getElementById("spread4"),
  document.getElementById("spread5"),
];

let currentIndex = -1;
let introDone = false;
let bookOpened = false;
let firstReadFinished = false;

function tryPlay(audio, reset = true) {
  if (!audio) return;
  try {
    if (reset) audio.currentTime = 0;
    audio.play().catch(() => {});
  } catch (_) {}
}

function showClosedBook() {
  introScene.classList.add("hidden");
  bookScene.classList.remove("hidden");
  setTimeout(() => {
    closedBook.classList.add("appear");
  }, 30);
}

function hideAllSpreads() {
  summarySpread.classList.remove("active");
  summarySpread.classList.add("hidden");

  spreads.forEach((spread) => {
    spread.classList.remove("active");
    spread.classList.add("hidden");
  });
}

function updateNav() {
  if (!bookOpened) {
    prevBtn.disabled = true;
    nextBtn.disabled = true;
    pageIndicator.textContent = "";
    return;
  }

  if (currentIndex === -1) {
    prevBtn.disabled = true;
    nextBtn.disabled = true;
    pageIndicator.textContent = "Sommaire";
    return;
  }

  prevBtn.disabled = currentIndex <= 0;
  nextBtn.disabled = currentIndex >= spreads.length - 1;

  if (currentIndex === spreads.length - 1) {
    pageIndicator.textContent = "Fin du chapitre 1";
  } else {
    pageIndicator.textContent = `Chapitre 1 · Page ${currentIndex + 1}`;
  }
}

function clearTypedDates() {
  document.querySelectorAll(".typed-date").forEach((el) => {
    el.textContent = "";
    el.classList.remove("typing");
    el.dataset.done = "false";
  });
}

function typeText(el, text) {
  if (!el || el.dataset.done === "true") return;

  el.textContent = "";
  el.classList.add("typing");
  el.dataset.done = "typing";

  let i = 0;
  const interval = setInterval(() => {
    el.textContent += text.charAt(i);
    if (i % 2 === 0) {
      tryPlay(soundTyping);
    }
    i += 1;

    if (i >= text.length) {
      clearInterval(interval);
      el.classList.remove("typing");
      el.dataset.done = "true";
    }
  }, 70);
}

function runTypingInSpread(spread) {
  const typedDates = spread.querySelectorAll(".typed-date");
  typedDates.forEach((el) => {
    const text = el.dataset.text || "";
    typeText(el, text);
  });
}

function showSummary() {
  hideAllSpreads();
  currentIndex = -1;
  summarySpread.classList.remove("hidden");
  summarySpread.classList.add("active");
  backSummaryBtn.classList.add("hidden");
  updateNav();
}

function showSpread(index) {
  if (index < 0 || index >= spreads.length) return;

  hideAllSpreads();
  currentIndex = index;

  const spread = spreads[index];
  spread.classList.remove("hidden");
  spread.classList.add("active");

  if (firstReadFinished) {
    backSummaryBtn.classList.remove("hidden");
  } else {
    backSummaryBtn.classList.add("hidden");
  }

  updateNav();
  runTypingInSpread(spread);

  if (index === spreads.length - 1) {
    firstReadFinished = true;
    backSummaryBtn.classList.remove("hidden");
  }
}

function nextSpread() {
  if (currentIndex === -1) return;
  if (currentIndex >= spreads.length - 1) return;
  tryPlay(soundFlip);
  showSpread(currentIndex + 1);
}

function prevSpread() {
  if (currentIndex <= 0) return;
  tryPlay(soundFlip);
  showSpread(currentIndex - 1);
}

introScene.addEventListener("click", () => {
  if (introDone) return;
  introDone = true;
  tryPlay(soundIntro);
  setTimeout(showClosedBook, 350);
});

closedBook.addEventListener("click", (event) => {
  event.stopPropagation();
  if (bookOpened) return;

  bookOpened = true;
  tryPlay(soundFlip);
  tryPlay(soundAmbient, false);

  closedBook.classList.add("opening");

  setTimeout(() => {
    closedBook.classList.add("hidden");
    openBook.classList.remove("hidden");
    showSummary();
  }, 900);
});

startReadingBtn.addEventListener("click", (event) => {
  event.stopPropagation();
  clearTypedDates();
  tryPlay(soundFlip);
  showSpread(0);
});

backSummaryBtn.addEventListener("click", (event) => {
  event.stopPropagation();
  tryPlay(soundFlip);
  showSummary();
});

if (returnSummaryBtn) {
  returnSummaryBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    tryPlay(soundFlip);
    showSummary();
  });
}

nextBtn.addEventListener("click", (event) => {
  event.stopPropagation();
  nextSpread();
});

prevBtn.addEventListener("click", (event) => {
  event.stopPropagation();
  prevSpread();
});

document.addEventListener("keydown", (event) => {
  if (!bookOpened) return;
  if (currentIndex === -1) return;

  if (event.key === "ArrowRight") {
    nextSpread();
  }

  if (event.key === "ArrowLeft") {
    prevSpread();
  }
});

spreads.forEach((spread) => {
  spread.addEventListener("click", (event) => {
    const interactive = event.target.closest("button, video, .nav-btn");
    if (interactive) return;
    nextSpread();
  });
});

updateNav();