# Data Record

All CNeuroMod data are distributed as [DataLad](https://www.datalad.org/) repositories hosted on GitHub under the [courtois-neuromod](https://github.com/courtois-neuromod) organisation. The master meta-repository, `cneuromod.all`, tracks all datasets and their derivatives as git submodules following [YODA principles](https://handbook.datalad.org/en/latest/basics/101-127-yoda.html). Full technical documentation is available at [docs.cneuromod.ca](https://docs.cneuromod.ca). Data are released under a [CC0 license](https://creativecommons.org/publicdomain/zero/1.0/legalcode).

## Repository structure

`cneuromod.all` is a DataLad YODA meta-repository with one git submodule per data component. Each experimental paradigm occupies a top-level folder (e.g., `friends/`, `hcptrt/`, `anat/`), which in turn contains independent submodules for each data component:

| Submodule suffix | Contents |
|---|---|
| `<dataset>/bids` | Raw BIDS data |
| `<dataset>/fmriprep` | fMRIPrep preprocessing derivatives |
| `<dataset>/mriqc` | MRIQC quality-control reports |
| `<dataset>/physprep` | Physiological preprocessing derivatives |
| `<dataset>/<other>` | Dataset-specific additional content |

Most data files are git-annex symlinks and must be explicitly retrieved with `datalad get`. Cloning the meta-repository fetches only metadata (git history, file pointers); data files are downloaded on demand. Recursive installation of submodules should be avoided, as submodules re-expose their own sub-submodules at differing versions for provenance tracking.

Most assets also carry the code and container images used to generate them, and the command that produced each output was recorded with `datalad run`; see [Code Availability](code_availability.md) for details and current limitations.

For example, the `friends` dataset (participants watching the sitcom *Friends*) exposes `friends/bids` (raw data), `friends/fmriprep` and `friends/mriqc` (preprocessing and quality-control derivatives), and `friends/physprep` (processed physiological recordings). Dataset-specific submodules follow the same convention — e.g. `shinobi/training` for behavioural-only at-home gameplay by the same four participants as the `shinobi` neuroimaging dataset, or `things/glm` and `things/glmsingle` for first-level model estimates. A full description of what each dataset contains is given in [Data Overview](data_overview.md).

## BIDS compliance

All functional and anatomical neuroimaging data are formatted according to the [Brain Imaging Data Structure (BIDS)](https://bids.neuroimaging.io/) specification. Multi-contrast and quantitative anatomical sequences follow the quantitative MRI extension, now part of the BIDS specification {cite:p}`karakuzu2022`. One deviation remains: spinal cord images carry a `bp-cspine` (body part) entity, adopted from a draft extension proposal, to distinguish them from brain anatomical images acquired with the same contrasts. This entity is not part of the current specification, which provides a `voi-<label>` (volume of interest) entity for the same purpose, and these files are listed in `.bidsignore`.

Session indices (`ses-001`, `ses-002`, …) reflect the order of data acquisition; the number of runs, tasks, and their order within a session vary across participants. A small number of session indices are skipped where an entire session was discarded for scanning issues.

All images covering the face — collected as part of the longitudinal anatomical protocol (`anat/bids`) — were anonymised by zeroing the face, teeth, and ear regions with a custom mask warped from MNI space.

## Derivatives and companion assets

{numref}`tab-asset-coverage` lists which derivatives and companion assets are available for each dataset; they are described below.

:::{table} **Derivatives and companion assets available for each CNeuroMod dataset.**
:name: tab-asset-coverage

| Asset | Datasets |
|---|---|
| 📁 BIDS | anat, emotion-videos, floc, friends, gamepad, harrypotter, hcptrt, hearing, langlocalizer, mario, mario3, mario_eeg, mariostars, movie10, multfs, mutemusic, narratives, ood, petit-prince, retinotopy, shinobi, things, triplets |
| 🧠 fMRIPrep | emotion-videos, floc, friends, gamepad, harrypotter, hcptrt, langlocalizer, mario, mario3, mariostars, movie10, multfs, mutemusic, narratives, ood, petit-prince, retinotopy, shinobi, things, triplets |
| 🫀 PhysPrep | emotion-videos, friends, harrypotter, mario, movie10, shinobi |
| 📈 timeseries | floc, friends, gamepad, harrypotter, hcptrt, langlocalizer, mario, mario3, mariostars, movie10, multfs, mutemusic, narratives, ood, petit-prince, retinotopy, shinobi, things, triplets |
| 👁️ Population Receptive Field | retinotopy |
| 📍 floc ROIs | floc |
| 🗺️ Mario scenes | mario |
| 🏗️ sMRIPrep | anat |
| 🕹️ Shinobi training | shinobi |
| 🎛️ Dashboards | floc, friends, mario, mario3, mariostars, movie10, ood, retinotopy, shinobi, things |
:::

### fMRIPrep

Functional data were preprocessed using fMRIPrep 20.2.5 {cite:p}`esteban2019` via an anatomical fast-track using sMRIPrep output (`--anat-derivatives`), ensuring a consistent anatomical basis across all functional datasets. The `--ignore slicetiming` flag was used. Outputs are provided in three spaces: native T1w, volumetric MNI152NLin2009cAsym, and surface-based fsLR-den-91k (grayordinates). Each functional run yields:

- `*_desc-preproc_bold.nii.gz` — preprocessed BOLD timeseries
- `*_boldref.nii.gz` — single-volume BOLD reference
- `*_desc-brain_mask.nii.gz` — brain mask
- `*_desc-confounds_timeseries.tsv` — confound regressors (motion parameters, CompCor components, global signals, framewise displacement, DVARS)

### sMRIPrep / FreeSurfer

Anatomical processing used sMRIPrep and FreeSurfer in both cross-sectional and longitudinal modes, providing cortical surface reconstructions, segmentations, and subject-specific atlases. Cortical flat maps are available via PyCortex surfaces (`anat/pycortex`).

### PhysPrep

Physiological signals were preprocessed using the CNeuroMod PhysPrep pipeline {cite:p}`picard2026physprep`, integrating Phys2Bids, NeuroKit2, and Systole. Outputs per run include:

- `*_physio.tsv.gz` / `*_physio.json` — raw segmented biosignals (in `<dataset>/bids`)
- `*_desc-preproc_physio.tsv.gz` — filtered and cleaned timeseries
- `*_desc-physio_events.tsv` — sparse extracted features (peaks, troughs, SCRs)
- `*_desc-quality.json` — run-level quality assessment (pass/fail per modality)

### Parcellated timeseries

fMRI timeseries capturing local BOLD fluctuations were extracted from the fMRIPrep derivatives with the [`cneuromod_extract_tseries`](https://github.com/courtois-neuromod/cneuromod_extract_tseries) library. Signal is standardized, detrended, smoothed, masked, vectorized and saved as 2D arrays suitable for machine-learning pipelines.

### Population receptive fields

Voxel-wise population receptive fields were estimated from the `retinotopy` dataset with the [analyzePRF](http://kendrickkay.net/analyzePRF/) MATLAB toolbox (commit `a3ac908`, based on release 1.6) in MATLAB R2021a.

### floc ROIs

Subject-specific functional regions of interest were derived from the `floc` dataset using a first-level GLM with Kanwisher-group parcels as spatial priors.

### Mario scenes

The 22 *Super Mario Bros.* levels used in `mario` are partitioned into 313 short scenes (≈15 per level), each annotated with game-design pattern labels, forming the atomic unit of analysis for behavioral and neural studies of gameplay.

### Interactive dashboards

Several datasets come with an interactive dashboard for browsing the data in a web browser. For
the movie and videogame datasets, the dashboard is a player: it plays the stimulus video or
the gameplay replay together with the parcellated BOLD signal on the brain, the physiological
recordings where available, and the annotations (speech, scenes, game events, button presses),
all on one clock. For `floc`, `retinotopy` and `things`, it is a static viewer of brain maps
(category-selective regions, population receptive fields, and the images that most strongly
drive each region) in volume, surface and flat-map views. Each dashboard is built by its own
repository, `<dataset>/dash` in `cneuromod.all`, on shared code
([`cneuromod.dash.code`](https://github.com/courtois-neuromod/cneuromod.dash.code)). Users with
data access can build a player locally for the full dataset, at a quality reduced to keep it
light (downscaled video, parcellated signal). A public demo of each dashboard, which for the
players is a sample of a few short clips from one participant, is served at
[dash.cneuromod.ca](https://dash.cneuromod.ca) with no download and no access request.
The dashboards are a way to preview the data, not a deposit: they are live websites that
change with the datasets.

## Data access and versioning

Five of the six participants have consented to fully open sharing; access to the
complete databank requires a registered-access data transfer agreement. `cneuromod.all`
uses yearly release tags to pin a specific state of all submodule pointers, enabling
exact reproduction of prior analyses. See [Data Availability](data_availability.md) for
deposit locations, license terms, access procedure, and download instructions.
