import { IMG } from "./images";

export interface Industry {
  t: string;
  d: string;
  img: string;
}

export const INDUSTRIES: Industry[] = [
  { t: "Warehousing", d: "Storage, movement and equipment support across general warehousing.", img: IMG.solMaterial },
  { t: "Logistics", d: "Dock support and material flow for distribution operations.", img: IMG.dock },
  { t: "Manufacturing", d: "Line-side handling and equipment support for production facilities.", img: IMG.indManufacturing },
  { t: "Industrial Facilities", d: "Conveyors, doors and building systems for industrial sites.", img: IMG.solFacility },
  { t: "Cold Storage", d: "PVC curtains and handling support for low-temperature environments.", img: IMG.indCold },
  { t: "Commercial Facilities", d: "CCTV, security and building management for commercial sites.", img: IMG.whsCctv },
];
