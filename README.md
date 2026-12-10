# The Courtois NeuroMod (CNeuroMod) Dataset

[![bioRxiv](https://img.shields.io/badge/bioRxiv-10.64898%2F2026.12.02.770826-b31b1b)](https://doi.org/10.64898/2026.12.02.770826)

Preprint: Boyle, Pinsard, St-Laurent, et al. (2026). *The CNeuroMod Dataset: Intensive Neuroimaging Across Diverse Tasks to Build Omnimodal Models of Individual Brains and Behaviour.* bioRxiv. https://doi.org/10.64898/2026.12.02.770826 ([version 1](https://www.biorxiv.org/content/10.64898/2026.12.02.770826v1) = release [`preprint-v1`](https://github.com/courtois-neuromod/cneuromod.paper/releases/tag/preprint-v1)).

This repository contains the source for the CNeuroMod dataset paper, written in [MyST Markdown](https://mystmd.org) and compiled with [Jupyter Book v2](https://next.jupyterbook.org).

## Setup

Install dependencies with [uv](https://docs.astral.sh/uv/):

```bash
uv sync
```

Initialize the source data submodule:

```bash
git submodule update --init source_data/cneuromod.all
```

This clones [`courtois-neuromod/cneuromod.all`](https://github.com/courtois-neuromod/cneuromod.all) (branch `main`) into `source_data/cneuromod.all/`, which provides the shared bibliography used by this book.

## Compiling the Article

### Preview as a website

```bash
uv run jupyter book start
```

This launches a local development server with live reload. Open the URL printed in the terminal.

### Build a static HTML site

```bash
uv run jupyter book build --html
```

Output is written to `_build/html/`.

### Build a PDF

```bash
uv run jupyter book build --pdf
```

### Build a Word version

MyST's docx export takes a single article, so the Word file is converted with pandoc from the
LaTeX export of the whole paper (the notebooks run, so the live numbers are filled in). PDF
figures are rasterized with `pdftoppm` (poppler-utils).

```bash
uv run jupyter book build --tex --execute --execute-parallel 1
uv run python scripts/build_docx.py   # writes exports/cneuromod_paper.docx
```

### Build all export formats

```bash
uv run jupyter book build --all
```

## Claude Code Skills

This project includes [Claude Code](https://claude.ai/code) skills to help co-authors draft and update paper sections. Skills are located in `.claude/skills/` and are automatically available to all collaborators who open this repo in Claude Code.

| Skill | Trigger | Description |
|---|---|---|
| `update-data-acquisition` | "update data acquisition" or `/update-data-acquisition` | Cross-references `paper/data_acquisition.md` against the `cneuromod.all` MRI docs, identifies corrections and new content, and proposes a revised paper section with proper citations. |
| `update-intro` | "update intro", "figure 1", "depth vs breadth", or `/update-intro` | Cross-references `paper/intro.md` against `participants.md`, `datasets.rst`, and the dataset comparison figure (`source_data/dataset_comparison/output_data/dataset_neuroimaging_depthvsbreadth.png`), and proposes a revised intro with Figure 1 embedded. |
| `update-data-availability` | "update data availability" or `/update-data-availability` | Cross-references `paper/data_availability.md` against `access.md` and `downloading.md` in `cneuromod.all`, identifies corrections and new content (deposit location, license, access process), and proposes a revised paper section with proper citations. |
| `update-data-overview` | "update data overview", "dataset coverage", "cognitive categories", or `/update-data-overview` | Regenerates `paper/data_overview.md` from every `dataset_info.yaml`, `README.md` and `CITATION.cff` in `cneuromod.all` via a bundled script: summary statistics with the CNeuroMod data-volume figure, then one section per cognitive category with a subsection per dataset (condensed overview, reference). With `--assets`, the script prints the asset coverage table used in `paper/data_record.md`. |
| `update-data-record` | "update data record", "repository structure", "BIDS compliance", or `/update-data-record` | Cross-references `paper/data_record.md` against `downloading.md`, `bids.md`, `fmriprep.md`, `smriprep.md`, `physprep.md`, and `access.md` in `cneuromod.all`, and proposes a revised section covering repository/submodule structure, BIDS compliance, derivatives format, and access/versioning — without duplicating the per-dataset descriptions in `data_overview.md`. |
| `update-acknowledgements` | "update acknowledgements", "author contributions", "funding", or `/update-acknowledgements` | Builds the contributor list by unioning every dataset's `contributors.json` in `cneuromod.all`, maps all-contributors roles to CRediT, splits core team from consortium, and drafts `paper/acknowledgements.md` plus the ordered author list for `myst.yml`. |
| `paper-skill-creator` | "create a skill for [paper section]" or `/paper-skill-creator` | Creates a new skill for drafting or updating any `paper/*.md` section, following the same pattern as `update-data-acquisition`. Also updates this README table. |

## Project Structure

| File / Folder | Description |
|---|---|
| `myst.yml` | Book configuration and table of contents |
| `references.bib` | BibTeX references (paper-specific) |
| `source_data/cneuromod.all/` | Git submodule — shared dataset docs and bibliography |
| `source_data/dataset_comparison/` | Git submodule — depth-vs-breadth dataset comparison figure |
| `source_data/qa_figures/` | Git submodule — MRIQC/tSNR data quality analysis |
| `source_data/connectome_stats/` | Git submodule — longitudinal stability / state-dependence of connectomes |
| `source_data/reuse_stats/` | Git submodule — reuse of the dataset (papers by year and type) |
| `author_review/` | Process and email template for the co-author review of author metadata |
| `paper/intro.md` | Introduction / Background |
| `paper/statement_of_need.md` | Statement of Need |
| `paper/data_acquisition.md` | Data Acquisition |
| `paper/data_record.md` | Data Record |
| `paper/data_overview.md` | Data Overview |
| `paper/technical_validation.md` | Technical Validation |
| `paper/usage_notes.md` | Usage Notes |
| `paper/data_availability.md` | Data Availability |
| `paper/code_availability.md` | Code Availability |
| `paper/acknowledgements.md` | Acknowledgements, Author Contributions, Funding & Competing Interests |
