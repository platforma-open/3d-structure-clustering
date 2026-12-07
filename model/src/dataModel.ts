import { kind } from "@platforma-open/milaboratories.3d-structure-clustering.kind";
import { createPlDataTableStateV2, DataModelBuilder } from "@platforma-sdk/model";
import { DEFAULT_SETTINGS } from "./params";
import type { BlockData } from "./types";

const initialGraphState = (title: string, fillColor: string) =>
  ({
    title,
    template: "bins",
    currentTab: null,
    layersSettings: { bins: { fillColor } },
    axesSettings: {
      axisY: { axisLabelsAngle: 0 as const, scale: "linear" },
      other: { binsCount: 30 },
    },
  }) satisfies import("@milaboratories/graph-maker").GraphMakerState;

const initialBubbleState = () =>
  ({
    title: "Cluster abundance",
    template: "dots",
    currentTab: null,
    layersSettings: {},
    axesSettings: {},
  }) satisfies import("@milaboratories/graph-maker").GraphMakerState;

export const blockDataModel = new DataModelBuilder({ kind })
  .from<BlockData>("v1")
  // The defaults only: the block declares `applyParams`, so a block created from
  // params is `applyParams(defaults, params)` and `init` never sees them.
  .init(() => ({
    customBlockLabel: "",

    dataset: undefined,
    ...DEFAULT_SETTINGS,

    tableState: createPlDataTableStateV2(),
    graphStateBubble: initialBubbleState(),
    graphStateHistogram: initialGraphState("Cluster size distribution", "#7da3d1"),
    alignmentModel: {},
  }));
