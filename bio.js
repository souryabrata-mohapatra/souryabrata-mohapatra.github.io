import { initializeResearchFeed } from "./app.js";
import { escapeHtml, renderImage, safeUrl } from "./ui.js";

// Edit profile copy and links here. The portrait is shared with the sidebar.
export const profile = {
  name: "Souryabrata Mohapatra",
  role: "Assistant Professor",
  department: "Department of Economics",
  institution: "IIT Jodhpur",
  image: "sourya.webp",
  heading: "Hello and welcome!",
  paragraphs: [
    "I am an applied economist at IIT Jodhpur, working on environmental and development questions. " +
    "My research asks how emerging economies can adapt to climate change, whether through smart farming or a shift to clean energy and circular systems. " +
    "I also study how the costs of structural change are distributed, with a focus on distress migration, gender gaps and household welfare. " +
    "I hold a PhD in Economics from the University of Auckland Business School."
  ],
  interests: [
    "Research Interests",
    "Climate Adaptation",
    "Farm Innovation",
    "Green Transition",
    "Just Migration",
    "Gender Inclusion",
    "Wellbeing Evaluation"
    ],
  news: ["Jun 2027 (upcoming): Invited Presentation at 8thCESUST2027, HUA Greece", 
    "Dec 2026: Invited Talk at JNU. Invited Talk at CURAJ. Invited Presentation at IGC2026, IIT Madras. Media feature in First India",
    "Nov 2026: Session Chaired at ICMGS2026, BITS Pilani Dubai", 
    "Oct 2026: Media Feature in Telangana Today. Invited Presentation at 34thAERA, PondiUni",
    "Sep 2026: CPCB Nominated Delegate at WCEF2026, Finnish Innovation Fund Sitra",
    "Aug 2026: Invited Presentation at 4thICEE, Penn State USA"
  ],
  links: [
    { label: "Email", icon: "mail.webp", href: "mailto:smohapatra@iitj.ac.in" },
    { label: "CV", icon: "cv.webp", href: "https://drive.google.com/file/d/1U140KvmDrV1PHdIoye6PJWZWILVVoAxL/view?usp=sharing" },
    { label: "Google Scholar", icon: "scholar.webp", href: "https://scholar.google.com/citations?user=TKbYqt0AAAAJ&hl=en" },
    { label: "LinkedIn", icon: "linkedin.webp", href: "https://www.linkedin.com/in/souryabrata" },
    { label: "ORCID", icon: "iD.webp", href: "https://orcid.org/0000-0002-3627-8739" },
    { label: "GitHub", icon: "github.webp", href: "https://github.com/souryabrata-mohapatra" }
  ],

};

export function renderProfileLinks() {
  return profile.links.map(({ label, icon, href }) =>
    `<a href="${safeUrl(href)}" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}" class="social-icon"${href.startsWith("mailto:") ? "" : ' target="_blank" rel="noopener noreferrer"'}>${renderImage(`icons/${icon}`, "", { className: "social-icon-image" })}</a>`
  ).join("");
}

export function renderBio() {
  const [coreInterest, ...outerInterests] = profile.interests;
  const researchInterests = [
    coreInterest ? `${coreInterest} at the centre` : "",
    ...outerInterests
  ].filter(Boolean);

  return `<section id="bio" class="page-section bio-section" aria-labelledby="bio-title">
    <div class="bio-details">
      <div class="bio-introduction">
        <h2 id="bio-title" class="page-title" tabindex="-1">${escapeHtml(profile.heading)}</h2>
        <div class="bio-copy">${profile.paragraphs.map((text) => `<p>${escapeHtml(text)}</p>`).join("")}</div>
        <section class="news-section" aria-labelledby="news-title">
          <div class="info-ticker" data-ticker="news" role="region" aria-labelledby="news-title">
            <h2 id="news-title" class="info-ticker-title">News</h2>
            <div class="info-ticker-window">
              <div class="info-ticker-track" aria-live="polite">
                ${profile.news.map((item, index) => `<p class="info-ticker-item${index === 0 ? " is-current" : ""}"${index === 0 ? "" : ' aria-hidden="true"'}><span>${escapeHtml(item)}</span></p>`).join("")}
              </div>
            </div>
            <div class="info-ticker-controls" role="group" aria-label="News controls">
              <button class="carousel-button info-ticker-button" type="button" data-news-direction="-1" aria-label="Show previous news item"><span class="news-chevron news-chevron-up" aria-hidden="true">&#8249;</span></button>
              <button class="carousel-button info-ticker-button" type="button" data-news-direction="1" aria-label="Show next news item"><span class="news-chevron news-chevron-down" aria-hidden="true">&#8249;</span></button>
            </div>
          </div>
        </section>
      </div>
      <aside class="interest-list" aria-labelledby="research-interests-title">
        <div class="interest-orbit" role="group" aria-label="Research interests: ${escapeHtml(researchInterests.join(", "))}">
          <strong class="interest-core">${escapeHtml(coreInterest || "Research Interests")}</strong>
          <div class="keyword-stack">
            ${outerInterests.map((interest, index) => {
              const angle = -90 + index * (360 / outerInterests.length);
              const radians = (angle * Math.PI) / 180;
              const x = 50 + Math.cos(radians) * 33;
              const y = 50 + Math.sin(radians) * 33;
              return `<span class="keyword${index === 0 ? " is-emphasized" : ""}" data-keyword-index="${index}" style="--x:${x}%;--y:${y}%" tabindex="0">${escapeHtml(interest)}</span>`;
            }).join("")}
          </div>
        </div>
      </aside>
    </div>
    <div class="research-feed" aria-labelledby="research-feed-title">
      <h2 id="research-feed-title" class="section-title">Scholarly Feed</h2>
      <div id="research-feed"><p class="empty-state" role="status">Loading research feed…</p></div>
    </div>
  </section>`;
}

export function mountBio(data, error) {
  initializeNewsTicker('[data-ticker="news"]');
  if (error) {
    document.getElementById("research-feed").innerHTML = '<p class="empty-state" role="status">The research feed is temporarily unavailable. Please try again later.</p>';
    return;
  }
  initializeResearchFeed(data);
  initializeKeywordRotation();
}

function initializeNewsTicker(selector) {
  const ticker = document.querySelector(selector);
  const track = ticker?.querySelector(".info-ticker-track");
  const items = track ? [...track.querySelectorAll(".info-ticker-item")] : [];
  if (items.length < 2) return;

  const itemHeight = items[0].offsetHeight;
  if (!itemHeight) return;
  let advanceTimer = null;
  let isAnimating = false;
  let direction = 1;
  let isPaused = false;

  const updateVisibleItems = () => {
    [...track.children].forEach((item, index) => {
      item.classList.toggle("is-current", index === 0);
      item.setAttribute("aria-hidden", index > 0 ? "true" : "false");
    });
  };

  const scheduleAdvance = () => {
    window.clearTimeout(advanceTimer);
    if (!isPaused && !isAnimating) {
      advanceTimer = window.setTimeout(() => moveTicker(1), 3000);
    }
  };

  const finishMove = () => {
    if (!isAnimating) return;
    if (direction > 0) track.append(track.firstElementChild);
    track.classList.add("is-resetting");
    track.style.transform = "translateY(0)";
    updateVisibleItems();
    void track.offsetHeight;
    track.classList.remove("is-resetting");
    isAnimating = false;
    scheduleAdvance();
  };

  const moveTicker = (step) => {
    if (isAnimating) finishMove();
    window.clearTimeout(advanceTimer);
    if (step < 0) {
      track.classList.add("is-resetting");
      track.prepend(track.lastElementChild);
      track.style.transform = `translateY(-${itemHeight}px)`;
      void track.offsetHeight;
      track.classList.remove("is-resetting");
    }
    direction = step;
    isAnimating = true;
    track.style.transform = `translateY(-${itemHeight}px)`;
    if (step < 0) {
      requestAnimationFrame(() => {
        track.style.transform = "translateY(0)";
      });
    }
  };

  track.addEventListener("transitionend", (event) => {
    if (event.target !== track || event.propertyName !== "transform") return;
    finishMove();
  });

  ticker.addEventListener("mouseenter", () => {
    isPaused = true;
    window.clearTimeout(advanceTimer);
  });
  ticker.addEventListener("mouseleave", () => {
    isPaused = false;
    scheduleAdvance();
  });

  ticker.querySelectorAll("[data-news-direction]").forEach((button) => {
    button.addEventListener("click", () => {
      moveTicker(Number(button.dataset.newsDirection));
    });
  });

  scheduleAdvance();
}

function initializeKeywordRotation() {
  const keywords = [...document.querySelectorAll(".keyword-stack .keyword")];
  if (!keywords.length) return;
  const orbit = keywords[0].closest(".interest-orbit");
  let activeIndex = keywords.findIndex((keyword) => keyword.classList.contains("is-emphasized"));
  if (activeIndex < 0) activeIndex = 0;
  let rotationTimer = null;
  let isPaused = false;

  const renderSectors = () => {
    const sectorAngle = 360 / keywords.length;
    const stops = keywords.map((_, index) => {
      const color = index === activeIndex
        ? "var(--interest-wedge-active)"
        : index % 2 === 0
          ? "var(--interest-wedge-a)"
          : "var(--interest-wedge-b)";
      return `${color} ${index * sectorAngle}deg ${(index + 1) * sectorAngle}deg`;
    });
    orbit.style.setProperty("--interest-background", `conic-gradient(from ${-sectorAngle / 2}deg, ${stops.join(", ")})`);
  };

  const updateEmphasis = (index) => {
    keywords[activeIndex].classList.remove("is-emphasized");
    activeIndex = index;
    keywords[activeIndex].classList.add("is-emphasized");
    renderSectors();
  };

  renderSectors();

  if (keywords.length < 2) return;

  const scheduleRotation = () => {
    window.clearTimeout(rotationTimer);
    if (isPaused) return;
    rotationTimer = window.setTimeout(() => {
      updateEmphasis((activeIndex + 1) % keywords.length);
      scheduleRotation();
    }, 2400);
  };
  const pauseRotation = () => {
    isPaused = true;
    window.clearTimeout(rotationTimer);
  };
  const resumeRotation = () => {
    isPaused = false;
    scheduleRotation();
  };

  orbit.addEventListener("mouseenter", pauseRotation);
  orbit.addEventListener("mouseleave", resumeRotation);
  orbit.addEventListener("focusin", pauseRotation);
  orbit.addEventListener("focusout", (event) => {
    if (!orbit.contains(event.relatedTarget)) resumeRotation();
  });
  scheduleRotation();
}
