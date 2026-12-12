# Code Availability

CNeuroMod treats reproducibility as a property of the data assets themselves, not only
of the analyses built on them. Code, software environments and data are versioned together
in DataLad datasets {cite:p}`halchenko2021`, the derivatives most used for machine
learning carry standard dataset metadata, and every analysis in this article was run
with the same lightweight framework. All of these repositories also document their
conventions in a form that coding agents can read.

## Versioned data assets

The databank is organised according to the YODA principles {cite:p}`wagner2023datalad`: each
component (a raw BIDS dataset, an fMRIPrep derivative, a set of extracted timeseries) is an
independent DataLad dataset that declares its own inputs, code and software environment as
nested subdatasets. A derivative such as `hcptrt/fmriprep` contains its inputs under
`sourcedata/` (the raw `hcptrt` BIDS dataset, the `anat.smriprep` anatomical derivatives and
TemplateFlow templates), the scripts and configuration files used to process each session
under `code/`, and the container images of the processing software under `containers/`
(a subdataset of the [ReproNim containers](https://github.com/ReproNim/containers)
collection). Each subdataset is pinned to an exact commit, and its file content is
addressed by checksum through git-annex. The same structure repeats at every step:
the timeseries datasets, for instance, pin both the fMRIPrep derivatives they were
extracted from and the version of the extraction library. Following any file back through these
pins leads to the raw data, and the release tags of `cneuromod.all` (see
[Data Availability](data_availability.md)) freeze this whole graph at a given point in time.

Processing steps were executed with `datalad run`, which records each computation as a git
commit. The commit message holds a machine-readable record of the command, its inputs, the
container image it ran in, its outputs and its exit status, as in this excerpt of the
record that produced one fMRIPrep session (command abridged and wrapped for readability):

```{code-verbatim} text
{
  "cmd": "containers/scripts/singularity_cmd run
          containers/images/bids/bids-fmriprep--20.2.5.sing
          -w ./workdir --participant-label 03
          --anat-derivatives ./sourcedata/smriprep
          --bids-filter-file
            code/fmriprep_study-hcptrt_sub-03_ses-011_bids_filters.json
          --output-spaces MNI152NLin2009cAsym T1w:res-iso2mm
          ... sourcedata/hcptrt ./ participant",
  "extra_inputs": [
    "containers/images/bids/bids-fmriprep--20.2.5.sing"
  ],
  "inputs": [
    "sourcedata/hcptrt/sub-03/ses-011/func/",
    "sourcedata/smriprep/sub-03/anat/",
    "..."
  ],
  "outputs": ["."],
  "exit": 0
}
```

Because the container image, the code and the inputs are all versioned in the same
dataset, this record captures the complete state of the computation, and
`datalad rerun` can repeat it. Provenance is preserved over the whole life cycle of an
asset: when data from new sessions are added or a derivative is regenerated, the new
outputs are recorded as new commits, and every earlier state remains available. Older
derivatives produced before this practice was adopted have no recorded command; for these,
the code and input versions are still pinned, but the exact invocation is not.

## Machine-learning-ready timeseries

Every timeseries dataset (see [Data Record](data_record.md)) is a valid
[Croissant](https://mlcommons.org/croissant/) 1.1 dataset {cite:p}`akhtar2024croissant`.
Croissant is the MLCommons metadata standard for machine-learning datasets, built on
schema.org. A `metadata.json` file at the root of each dataset describes its license, its
files, and one record set per spatial representation (the individual `cneuromod26` and
group-level Schaefer 1,000-parcel atlases {cite:p}`schaefer2018`, and voxel-wise timeseries
in MNI and native space). Each record links a subject and run identifier to the HDF5 array
of the run's timeseries, the parcellation it was extracted with and the matching
grey-matter mask. These datasets can therefore be read with generic Croissant loaders such
as `mlcroissant`, indexed by dataset search engines, and consumed by machine-learning
frameworks without any CNeuroMod-specific code.

## Reproducible analyses

The analyses and figures of this article were produced with
[airoh](https://github.com/airoh-pipeline/airoh), a Python package of reusable
[invoke](https://www.pyinvoke.org/) tasks, and its project template
[airoh-project](https://github.com/airoh-pipeline/airoh-project). The framework was developed
in part for this project and applies a small set of consistent principles. Every
repository separates inputs (`source_data/`) from computed results (`output_data/`), and
exposes the same commands. `invoke fetch` retrieves the inputs (DataLad subdatasets, git
submodules or files), pinned to the versions the analysis was run on. `invoke run` then
executes the full pipeline offline from what is on disk, and never pulls data on its own.
Steps are skipped when their outputs already exist, `invoke run --force` regenerates
everything from scratch, a smoke mode checks the pipeline end to end on a small subset,
and, in most repositories, `invoke verify` checks that code, configuration, data and
documentation still agree.
Heavy computation lives in Python modules; notebooks only turn the computed results into
figure panels. The repositories, and the figures they generate, are:

- the depth-versus-breadth comparison of dense neuroimaging datasets
  ({numref}`fig-dataset-landscape`):
  [`courtois-neuromod/cneuromod.all.comparison`](https://github.com/courtois-neuromod/cneuromod.all.comparison);
- the per-subject data volume across CNeuroMod datasets ({numref}`fig-cneuromod-volume`)
  and all dataset statistics quoted in the text:
  [`courtois-neuromod/cneuromod.all.statistics`](https://github.com/courtois-neuromod/cneuromod.all.statistics);
- fMRI data quality ({numref}`fig-fmri-quality`):
  [`courtois-neuromod/cneuromod.all.qa_figures`](https://github.com/courtois-neuromod/cneuromod.all.qa_figures);
- grey matter stability ({numref}`fig-anat-stability`):
  [`courtois-neuromod/anat.stability_grey_matter`](https://github.com/courtois-neuromod/anat.stability_grey_matter);
- connectome stability and state dependence ({numref}`fig-connectome-stability`):
  [`courtois-neuromod/cneuromod.all.connectome_stats`](https://github.com/courtois-neuromod/cneuromod.all.connectome_stats);
- data reuse ({numref}`fig-reuse`):
  [`courtois-neuromod/cneuromod.all.reuse_stats`](https://github.com/courtois-neuromod/cneuromod.all.reuse_stats).

The interactive dashboards (see [Data Record](data_record.md)) follow the same conventions.
The build pipeline and the player are shared code,
[`courtois-neuromod/cneuromod.dash.code`](https://github.com/courtois-neuromod/cneuromod.dash.code);
each dataset's dashboard is built by its own repository, `courtois-neuromod/<dataset>.dash`
(for instance [`friends.dash`](https://github.com/courtois-neuromod/friends.dash)), registered
as `<dataset>/dash` in `cneuromod.all`; and the hub that assembles the public demos is
[`courtois-neuromod/cneuromod.dash`](https://github.com/courtois-neuromod/cneuromod.dash).

The manuscript itself is part of this chain. It is a Jupyter Book
([`courtois-neuromod/cneuromod.paper`](https://github.com/courtois-neuromod/cneuromod.paper))
that includes each analysis repository as a git submodule; the version presented here is
release [`preprint-v1`](https://github.com/courtois-neuromod/cneuromod.paper/releases/tag/preprint-v1) (bioRxiv version 1, [doi:10.64898/2026.12.02.770826](https://doi.org/10.64898/2026.12.02.770826)), built against `cneuromod.all` release `2026.12`. No
statistic is typed into the
text: dataset, subject and hour counts are read at build time from the tables of the
statistics repository, which are generated from a recorded commit of `cneuromod.all`.
Rebuilding the article after a new data release therefore updates every number and
figure consistently.

## Documentation for coding agents

`cneuromod.all`, the airoh template and every analysis repository listed above include a
detailed `CLAUDE.md` file. These files are written for coding agents. They describe the
repository's architecture and commands, and they spell out the conventions and pitfalls that
are not obvious from the code: for instance, that submodules of `cneuromod.all` must
never be installed recursively, that unretrieved files appear as broken git-annex symlinks,
which metadata fields are generated by continuous integration and must not be edited by
hand, and how analysis tasks are named, cached and cleaned. With this documentation and
the Croissant metadata of the timeseries, both the data and the code can be used directly
by AI coding assistants. This lowers the cost of building new analyses and machine-learning
pipelines on CNeuroMod.
