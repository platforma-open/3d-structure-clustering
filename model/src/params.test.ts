import type { BlockParams } from "@platforma-open/milaboratories.3d-structure-clustering.kind";
import { createDatasetSelection, createPrimaryRef } from "@platforma-sdk/model";
import { describe, expect, test } from "vitest";
import { blockDataModel } from "./dataModel";
import { applyParams, deriveTemplateParams } from "./params";
import type { BlockData } from "./types";

const defaults = (): BlockData => blockDataModel.getDefaultData().data;

/** Params as the block receives them: they cross a JSON boundary, which drops undefined keys. */
const viaJson = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const structures = createDatasetSelection(
  createPrimaryRef({ __isRef: true, blockId: "prediction", name: "pdbs" }),
);
const otherStructures = createDatasetSelection(
  createPrimaryRef(
    { __isRef: true, blockId: "lead-selection", name: "pdbs" },
    { __isRef: true, blockId: "lead-selection", name: "subset" },
  ),
);

/** A block the user configured, ran and looked at. */
function filled(): BlockData {
  const data = defaults();
  return {
    ...data,
    customBlockLabel: "CDR-H3 shapes",
    dataset: structures,
    clusteringMode: "easy-cluster",
    alignmentType: "cdrh3",
    tmScoreThreshold: 0.55,
    coverageThreshold: 0.8,
    cdrh3FlankResidues: 8,
    cpu: 8,
    mem: 32,
    graphStateBubble: { ...data.graphStateBubble, title: "Top clusters" },
    graphStateHistogram: { ...data.graphStateHistogram, currentTab: "settings" },
    alignmentModel: { version: 1 },
  };
}

const datas: [string, () => BlockData][] = [
  ["defaults", defaults],
  ["filled data", filled],
];

const params: [string, BlockParams][] = [
  ["no params", {}],
  ["dataset only", { dataset: otherStructures }],
  [
    "every field",
    {
      dataset: otherStructures,
      clusteringMode: "easy-linclust",
      alignmentType: "full_pdb",
      tmScoreThreshold: 0.9,
      coverageThreshold: 0.85,
      cdrh3FlankResidues: 3,
    },
  ],
  ["settings without a dataset", { alignmentType: "cdrh3", tmScoreThreshold: 0.7 }],
];

describe("applyParams(d, templateParams(d)) is d", () => {
  for (const [name, data] of datas) {
    test(name, () => {
      const d = data();
      expect(applyParams(d, viaJson(deriveTemplateParams(d)))).toEqual(d);
    });
  }
});

describe("templateParams(applyParams(d, p)) does not depend on d", () => {
  for (const [paramsName, p] of params) {
    for (const [dataName, data] of datas) {
      test(`${paramsName} onto ${dataName}`, () => {
        expect(deriveTemplateParams(applyParams(data(), viaJson(p)))).toEqual(
          deriveTemplateParams(applyParams(defaults(), viaJson(p))),
        );
      });
    }
  }
});

describe("applyParams", () => {
  test("onto the defaults, gives what a block created from the params always had", () => {
    expect(
      applyParams(defaults(), viaJson({ dataset: structures, alignmentType: "cdrh3" })),
    ).toEqual({
      ...defaults(),
      dataset: structures,
      alignmentType: "cdrh3",
      clusteringMode: "easy-cluster",
      tmScoreThreshold: 0.95,
      coverageThreshold: 0.95,
      cdrh3FlankResidues: 5,
    });
  });

  test("writes the defaults for what the params leave out", () => {
    const d = applyParams(filled(), viaJson({ tmScoreThreshold: 0.6 }));
    expect(d.dataset).toBeUndefined();
    expect(d.tmScoreThreshold).toBe(0.6);
    expect(d.alignmentType).toBe("full_pdb_aa");
    expect(d.coverageThreshold).toBe(0.95);
    expect(d.cdrh3FlankResidues).toBe(5);
  });

  test("keeps what the params do not describe", () => {
    const before = filled();
    const d = applyParams(before, viaJson({ dataset: otherStructures }));
    expect(d.dataset).toEqual(otherStructures);
    expect(d.customBlockLabel).toBe(before.customBlockLabel);
    expect(d.cpu).toBe(before.cpu);
    expect(d.mem).toBe(before.mem);
    expect(d.tableState).toEqual(before.tableState);
    expect(d.graphStateBubble).toEqual(before.graphStateBubble);
    expect(d.graphStateHistogram).toEqual(before.graphStateHistogram);
    expect(d.alignmentModel).toEqual(before.alignmentModel);
  });
});
