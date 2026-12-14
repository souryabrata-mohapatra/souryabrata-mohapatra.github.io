import { renderEntry, renderImage } from "./ui.js";

// Add entries as { title, authors, year, description, link, abstract }.
export const workingPapers = [
  {
    title: "Agri-Smart apps, farm returns and unequal gains: Evidence on digital transformation among Indian smallholders",
    authors: "with Dayakar Peddi, Kirtti Ranjan Paltasingh, and Dukhabandhu Sahoo",
    year: "R&R",
    // description: "Revise and resubmit",
    publication: "Journal of Rural Studies",
    link: "TBC"
  },
  {
    title: "Globalisation and women’s empowerment: Uneven pathways across countries, income groups, and regional economic blocs",
    authors: "with Surbhi Mishra and Dukhabandhu Sahoo",
    year: "R&R",
    // description: "Draft",
    publication: "Review of Development Economics",
    link: "TBC"
  },
  {
    title: "How do agricultural development and institutions shape GHG emissions? A STIRPAT–EKC analysis",
    authors: "with Snehaprava Sahoo, Devi Prasad Dash, and Kaliappa Kalirajan",
    year: "R&R",
    // description: "Draft",
    publication: "Empirical Economics",
    link: "TBC"
  }
];

const workingPaperFigures = [
  { file: "WP_1.webp", caption: "Source: Working paper 3" },
  { file: "WP_2.webp", caption: "Source: Working paper 2" }
];

export function renderWorkingPapers() {
  return `<section id="working-papers" class="page-section" aria-labelledby="working-papers-title">
    <h2 id="working-papers-title" class="section-title" tabindex="-1">Working Papers</h2>
    <div class="publication-columns working-paper-columns">
      <div class="publication-main">
        ${workingPapers.length ? workingPapers.map((paper, index) => renderEntry({ ...paper, label: workingPapers.length - index })).join("") : '<p class="empty-state">Details coming soon.</p>'}
      </div>
      <aside class="publication-gallery" aria-label="Working paper figures">
        ${workingPaperFigures.map(({ file, caption }) => `<figure class="publication-figure">
          ${renderImage(`images/working_paper/${file}`, caption)}
          <figcaption>${caption}</figcaption>
        </figure>`).join("")}
      </aside>
    </div>
  </section>`;
}
