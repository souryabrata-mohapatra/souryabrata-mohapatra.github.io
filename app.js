import { escapeHtml, renderPublication, safeUrl } from "./ui.js";
import { journalRatings } from "./journal-ratings.js";

let scholarData = null;
let visibleCount = 0;
let moveDirection = 1;
let scimagoJournalCatalog = null;
let scimagoJournalCatalogPromise = null;
let autoPlayTimer = null;
let transitionTimer = null;
let isAnimating = false;
let isPointerOverCarousel = false;
let isFocusWithinCarousel = false;
let dragStartX = 0;
let dragDistance = 0;
let isDragging = false;
let didDrag = false;

const TOP_RESULTS_MOBILE = 6;
const TOP_RESULTS_DESKTOP = 10;
const AUTO_PLAY_DELAY = 2000;
const DRAG_MOVE_THRESHOLD = 50;

// Bio mounts this module after main.js loads the shared publication data.
export function initializeResearchFeed(data) {
  scholarData = data;
  initializeCarousel();
  renderCarousel();

  if (getSortedArticles().some((article) => !journalRatings[article.citation_id])) {
    loadScimagoJournalCatalog()
      .then(() => {
        const hasNewRatings = getSortedArticles().some((article) =>
          !journalRatings[article.citation_id] && findScimagoQuartile(article.publication)
        );
        if (hasNewRatings) renderCarousel();
      })
      .catch((error) => {
        console.error("Unable to load the SCImago journal catalog.", error);
        const notice = document.createElement("p");
        notice.className = "empty-state";
        notice.setAttribute("role", "status");
        notice.textContent = "Some journal ratings could not be loaded.";
        document.getElementById("research-feed").append(notice);
      });
  }
}

function initializeCarousel() {
  document.getElementById("research-feed").innerHTML = `
    <div id="carouselWrapper" class="carousel-wrapper">
      <button
        id="carouselPrev"
        class="carousel-button carousel-button-prev"
        type="button"
        aria-label="Show previous publication"
      >&#8249;</button>

      <div class="carousel-viewport">
        <div id="carouselTrack" class="carousel-track"></div>
      </div>

      <button
        id="carouselNext"
        class="carousel-button carousel-button-next"
        type="button"
        aria-label="Show next publication"
      >&#8250;</button>
    </div>
  `;

  document.getElementById("carouselPrev").addEventListener("click", (event) => {
    event.preventDefault();
    moveCarousel(-1, true);
  });

  document.getElementById("carouselNext").addEventListener("click", (event) => {
    event.preventDefault();
    moveCarousel(1, true);
  });

  document
    .getElementById("carouselTrack")
    .addEventListener("transitionend", handleTransitionEnd);

  const wrapper = document.getElementById("carouselWrapper");

  wrapper.addEventListener("mouseenter", () => {
    isPointerOverCarousel = true;
    pauseAutoPlay();
  });

  wrapper.addEventListener("mouseleave", () => {
    isPointerOverCarousel = false;
    scheduleAutoPlay();
  });

  wrapper.addEventListener("focusin", () => {
    isFocusWithinCarousel = true;
    pauseAutoPlay();
  });

  wrapper.addEventListener("focusout", (event) => {
    if (!wrapper.contains(event.relatedTarget)) {
      isFocusWithinCarousel = false;
      scheduleAutoPlay();
    }
  });

  wrapper.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveCarousel(-1, true);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      moveCarousel(1, true);
    }
  });

  wrapper.addEventListener("pointerdown", handleDragStart);
  wrapper.addEventListener("pointermove", handleDragMove);
  wrapper.addEventListener("pointerup", handleDragEnd);
  wrapper.addEventListener("pointercancel", handleDragEnd);
  wrapper.addEventListener("lostpointercapture", handleDragEnd);
  wrapper.addEventListener("dragstart", (event) => event.preventDefault());

  wrapper.addEventListener("click", (event) => {
    if (didDrag) {
      event.preventDefault();
      event.stopPropagation();
      didDrag = false;
    }
  }, true);

  initializeSwipe();
  window.addEventListener("resize", handleResize);
  document.addEventListener("visibilitychange", scheduleAutoPlay);
}

function handleDragStart(event) {
  if (
    event.pointerType === "touch" ||
    event.button !== 0 ||
    event.target.closest(".carousel-button, a")
  ) {
    return;
  }

  const wrapper = document.getElementById("carouselWrapper");

  dragStartX = event.clientX;
  dragDistance = 0;
  isDragging = true;
  didDrag = false;
  pauseAutoPlay();
  wrapper.classList.add("is-dragging");
  wrapper.setPointerCapture(event.pointerId);
}

function handleDragMove(event) {
  if (!isDragging) {
    return;
  }

  dragDistance = event.clientX - dragStartX;

  if (Math.abs(dragDistance) >= 6) {
    didDrag = true;
    event.preventDefault();
  }
}

function handleDragEnd(event) {
  if (!isDragging) {
    return;
  }

  const wrapper = document.getElementById("carouselWrapper");

  isDragging = false;
  wrapper.classList.remove("is-dragging");

  if (
    event.pointerId !== undefined &&
    wrapper.hasPointerCapture(event.pointerId)
  ) {
    wrapper.releasePointerCapture(event.pointerId);
  }

  if (Math.abs(dragDistance) >= DRAG_MOVE_THRESHOLD) {
    moveCarousel(dragDistance < 0 ? 1 : -1, true);
  } else {
    scheduleAutoPlay();
  }

  dragDistance = 0;
}

function initializeSwipe() {
  const wrapper = document.getElementById("carouselWrapper");
  let startX = 0;

  wrapper.addEventListener(
    "touchstart",
    (event) => {
      startX = event.touches[0].clientX;
      pauseAutoPlay();
    },
    { passive: true },
  );

  wrapper.addEventListener(
    "touchend",
    (event) => {
      const distance = startX - event.changedTouches[0].clientX;

      if (Math.abs(distance) > 50) {
        moveCarousel(distance > 0 ? 1 : -1, true);
      } else {
        scheduleAutoPlay();
      }
    },
    { passive: true },
  );
}

function getVisibleCount() {
  // Measure the available column, not the full window beside the fixed sidebar.
  const width = document.querySelector(".carousel-viewport").clientWidth;
  if (width < 520) return 1;
  return width < 860 ? 2 : 3;
}

function getTopResults() {
  return window.innerWidth < 600
    ? TOP_RESULTS_MOBILE
    : TOP_RESULTS_DESKTOP;
}

function getSortedArticles() {
  return [...(scholarData?.articles || [])]
    .sort((a, b) => Number(b.year || 0) - Number(a.year || 0))
    .slice(0, getTopResults());
}

function renderCarousel() {
  const articles = getSortedArticles();
  const track = document.getElementById("carouselTrack");

  pauseAutoPlay();
  visibleCount = getVisibleCount();
  isAnimating = false;
  for (const id of ["carouselPrev", "carouselNext"]) {
    document.getElementById(id).disabled = articles.length <= visibleCount;
  }

  if (!articles.length) {
    track.innerHTML = `
      <div class="carousel-empty">No research feed items available.</div>
    `;
    return;
  }

  track.style.setProperty("--visible-items", visibleCount);
  track.innerHTML = articles.map(createCardMarkup).join("");

  requestAnimationFrame(() => {
    updateCarouselPosition(false);
    scheduleAutoPlay();
  });
}

function createCardMarkup(article) {
  const journalRating = getJournalRating(article);

  return `
    <article class="research-card carousel-card">
      <div class="entry-title">
        <a href="${safeUrl(article.link)}" target="_blank" rel="noopener noreferrer">
          ${escapeHtml(article.title)}
        </a>
      </div>

      <div class="entry-meta">
        ${escapeHtml(article.authors || "")}
      </div>

      <div class="research-card-publication">
        <div class="publication-source">
          ${renderPublication(article.publication, article.year)}
          ${journalRating ? `<span class="journal-rating" title="SCImago journal quartile">${escapeHtml(journalRating)}</span>` : ""}
        </div>
      </div>
    </article>
  `;
}

function getJournalRating(article) {
  const mappedRating = article?.citation_id
    ? journalRatings[article.citation_id]
    : "";
  if (mappedRating) return mappedRating;
  return findScimagoQuartile(article?.publication);
}

function normalizeJournalName(value) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function findScimagoQuartile(publication) {
  if (typeof publication !== "string" || !scimagoJournalCatalog) return "";

  const normalizedPublication = normalizeJournalName(publication);
  for (const title of scimagoJournalCatalog.titles) {
    if (
      normalizedPublication === title ||
      normalizedPublication.startsWith(`${title} `)
    ) {
      const quartile = scimagoJournalCatalog.quartiles[title];
      return typeof quartile === "string" && /^Q[1-4]$/.test(quartile)
        ? quartile
        : "";
    }
  }
  return "";
}

function loadScimagoJournalCatalog() {
  if (!scimagoJournalCatalogPromise) {
    scimagoJournalCatalogPromise = fetch("scimago-journals.json")
      .then((response) => {
        if (!response.ok) {
          throw new Error(`SCImago catalog request failed (${response.status})`);
        }
        return response.json();
      })
      .then((catalog) => {
        if (
          !catalog ||
          typeof catalog.quartiles !== "object" ||
          !catalog.quartiles ||
          Array.isArray(catalog.quartiles)
        ) {
          throw new Error("Invalid SCImago journal catalog");
        }
        scimagoJournalCatalog = {
          quartiles: catalog.quartiles,
          titles: Object.keys(catalog.quartiles).sort((a, b) => b.length - a.length),
        };
      });
  }
  return scimagoJournalCatalogPromise;
}

function getCardStep() {
  const track = document.getElementById("carouselTrack");
  const card = track.querySelector(".carousel-card");

  if (!card) { return 0; }

  const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
  return card.getBoundingClientRect().width + gap;
}

function updateCarouselPosition(smooth = true, offset = 0) {
  const track = document.getElementById("carouselTrack");
  track.classList.toggle("is-resetting", !smooth);
  track.style.transform = `translateX(-${offset}px)`;
}

function moveCarousel(direction, userInitiated = false) {
  const articles = getSortedArticles();

  if (articles.length <= visibleCount) {
    if (userInitiated) {
      scheduleAutoPlay();
    }
    return;
  }

  if (isAnimating) {
    if (!userInitiated) {
      return;
    }

    finishCarouselMove();
  }

  pauseAutoPlay();
  const track = document.getElementById("carouselTrack");
  moveDirection = direction;
  isAnimating = true;
  if (direction < 0) {
    track.prepend(track.lastElementChild);
    updateCarouselPosition(false, getCardStep());
    void track.offsetHeight;
    requestAnimationFrame(() => updateCarouselPosition(true));
  } else {
    updateCarouselPosition(true, getCardStep());
  }

  window.clearTimeout(transitionTimer);
  transitionTimer = window.setTimeout(finishCarouselMove, 550);
}

function handleTransitionEnd(event) {
  if (
    event.target !== document.getElementById("carouselTrack") ||
    event.propertyName !== "transform"
  ) {
    return;
  }

  finishCarouselMove();
}

function finishCarouselMove() {
  if (!isAnimating) {
    return;
  }

  window.clearTimeout(transitionTimer);
  transitionTimer = null;

  const track = document.getElementById("carouselTrack");
  if (moveDirection > 0) track.append(track.firstElementChild);
  updateCarouselPosition(false);
  void track.offsetHeight;

  isAnimating = false;
  scheduleAutoPlay();
}

function scheduleAutoPlay() {
  pauseAutoPlay();

  if (
    document.hidden ||
    isPointerOverCarousel ||
    isFocusWithinCarousel ||
    getSortedArticles().length <= visibleCount
  ) {
    return;
  }

  autoPlayTimer = window.setTimeout(() => {
    moveCarousel(1);
  }, AUTO_PLAY_DELAY);
}

function pauseAutoPlay() {
  window.clearTimeout(autoPlayTimer);
  autoPlayTimer = null;
}

function handleResize() {
  window.clearTimeout(transitionTimer);
  transitionTimer = null;
  if (isAnimating) finishCarouselMove();

  const nextVisibleCount = getVisibleCount();

  if (nextVisibleCount !== visibleCount) {
    renderCarousel();
    return;
  }

  updateCarouselPosition(false);
}

window.addEventListener("beforeunload", () => {
  pauseAutoPlay();
  window.clearTimeout(transitionTimer);
});
