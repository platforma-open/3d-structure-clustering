import type { BlockParams } from "@platforma-open/milaboratories.3d-structure-clustering.kind";
import type { BlockData } from "./types";

/**
 * The settings a block starts with when nothing seeds them.
 *
 * `cdrh3FlankResidues` is only consulted in cdrh3 mode. Trade-off: a small flank
 * keeps the cluster signal CDR-focused but starves TM-score's length-dependent
 * d0; a large flank pulls in highly-conserved FR3-end + FR4 residues and
 * re-introduces the framework-dominated "one huge cluster" symptom. flank=5 puts
 * fragments at ~23 aa (d0 ≈ 0.7 Å) — still loop-dominated but long enough for
 * TM-scoring to discriminate, with FoldSeek's k-mer prefilter able to find
 * candidate pairs.
 */
export const DEFAULT_SETTINGS: Required<Omit<BlockParams, "dataset">> = {
  clusteringMode: "easy-cluster",
  alignmentType: "full_pdb_aa",
  tmScoreThreshold: 0.95,
  coverageThreshold: 0.95,
  cdrh3FlankResidues: 5,
};

/**
 * The init-params projection — the inverse of {@link applyParams}. It names
 * exactly the fields the kind's `BlockParams` declares, so exporting a block to a
 * template and applying that template round-trips.
 *
 * `dataset` goes with them, so a project made from the template clusters the
 * structures of the block the original one read. `cpu` and `mem` describe the
 * machine a run gets, not the analysis. `customBlockLabel` and the view state
 * are not configuration.
 */
export function deriveTemplateParams(data: BlockData): BlockParams {
  return {
    dataset: data.dataset,
    clusteringMode: data.clusteringMode,
    alignmentType: data.alignmentType,
    tmScoreThreshold: data.tmScoreThreshold,
    coverageThreshold: data.coverageThreshold,
    cdrh3FlankResidues: data.cdrh3FlankResidues,
  };
}

/**
 * Puts params onto block data — the inverse of {@link deriveTemplateParams}. A
 * block created from params gets them on top of its defaults; a block
 * reconfigured by them gets them on top of its current data.
 *
 * Every params field is written, and one the params leave out is the default:
 * `dataset` is unset, each setting takes {@link DEFAULT_SETTINGS}. The thresholds
 * take those defaults whatever the alignment type — the UI moves them to the
 * mode's own range only when the user switches the type.
 *
 * What the params do not describe is kept: `customBlockLabel`, `cpu`, `mem`, the
 * table and graph states and the alignment model.
 */
export function applyParams(data: BlockData, params: BlockParams): BlockData {
  return {
    ...data,
    dataset: params.dataset,
    clusteringMode: params.clusteringMode ?? DEFAULT_SETTINGS.clusteringMode,
    alignmentType: params.alignmentType ?? DEFAULT_SETTINGS.alignmentType,
    tmScoreThreshold: params.tmScoreThreshold ?? DEFAULT_SETTINGS.tmScoreThreshold,
    coverageThreshold: params.coverageThreshold ?? DEFAULT_SETTINGS.coverageThreshold,
    cdrh3FlankResidues: params.cdrh3FlankResidues ?? DEFAULT_SETTINGS.cdrh3FlankResidues,
  };
}
