# Souryabrata Mohapatra

Official academic website of **Souryabrata Mohapatra**, Assistant Professor of
Economics at the Indian Institute of Technology Jodhpur.

## About

Souryabrata Mohapatra is an economist whose research focuses on climate risks,
agricultural transformation, circular systems, energy transitions, and distress
migration.

## Research

The website presents his publications, working papers, research projects, and
academic interests.

## Teaching

His teaching interests include microeconomics, environmental economics, and
econometrics.

## Academic profiles

- [IIT Jodhpur faculty profile](https://iitj.ac.in/People/Profile/4fb56892-ba9f-4c24-b406-b68b8928934b)
- [Google Scholar](https://scholar.google.com/citations?user=TKbYqt0AAAAJ&hl=en)
- [ORCID](https://orcid.org/0000-0002-3627-8739)
- [LinkedIn](https://www.linkedin.com/in/souryabrata)
- [Curriculum Vitae](https://drive.google.com/file/d/1U140KvmDrV1PHdIoye6PJWZWILVVoAxL/view?usp=sharing)

## Website

The public website is available at
<https://souryabrata-mohapatra.github.io/>.

The Google Sites page is available at
<https://sites.google.com/view/souryabrata/home>.

## Search indexing

The website is configured for search indexing through
[robots.txt](./robots.txt) and [sitemap.xml](./sitemap.xml). Submit the sitemap
URL in [Google Search Console](https://search.google.com/search-console) after
the website URL has changed.

## Updating the SCImago journal catalog

The scholarly feed first checks the citation-ID ratings in `journal-ratings.js`.
For publications without a mapped rating, it uses the normalized journal names in `scimago-journals.json`.

To refresh the catalog with a newer SCImago CSV:

1. Save the semicolon-delimited CSV in the repository root with its year in the
   filename (for example, `scimagojr 2025.csv`).
2. Run the converter (Python standard library only):

   ```sh
   python scripts/build_scimago_catalog.py "scimagojr 2025.csv"
   ```

   The command writes `scimago-journals.json`. The converter keeps journal rows
   with Q1–Q4 ratings, normalizes titles the same way as the website, and marks
   conflicting normalized names as ambiguous so they are not displayed. The
   CSV is only needed to regenerate the JSON; the website uses the JSON file.
