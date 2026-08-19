import { IMG } from "./images";

export interface SolutionItem {
  n: string;
  t: string;
  img: string | null;
  d: string;
  pts: string[];
}

export const SOLUTION_ITEMS: SolutionItem[] = [
  {
    n: "01",
    t: "Warehouse Conveyors",
    img: IMG.whsConveyor,
    d: "Supply and installation of warehouse conveyor systems supporting movement between receiving, storage, picking and dispatch.",
    pts: [
      "Conveyor layout discussion",
      "Section and component supply",
      "Installation and alignment",
      "Flow integration with existing operations",
    ],
  },
  {
    n: "02",
    t: "Warehouse Inventory Solutions — WMS / WCS",
    img: null,
    d: "Warehouse inventory-control solutions including WMS and WCS layers that connect stock, equipment and movement across the facility.",
    pts: ["Requirement review", "Solution scoping", "Implementation support", "Coordination with warehouse operations"],
  },
  {
    n: "03",
    t: "CCTV & Security",
    img: IMG.whsCctv,
    d: "Surveillance and security-system solutions for warehouses, facilities and commercial sites — designed around coverage and operational needs.",
    pts: ["Camera placement planning", "Installation of CCTV infrastructure", "Recording and monitoring setup", "Security system support"],
  },
  {
    n: "04",
    t: "Building Management Systems",
    img: null,
    d: "Smart building monitoring and management solutions supporting facility teams with visibility over building services.",
    pts: ["System scope review", "BMS installation support", "Building services monitoring", "Facility operations integration"],
  },
  {
    n: "05",
    t: "Industrial PVC Curtains",
    img: IMG.whsPvc,
    d: "PVC strip curtains for cold rooms and industrial facilities — temperature separation, dust control and traffic zoning.",
    pts: ["Measurement and layout", "Strip curtain supply", "Installation", "Replacement strips and support"],
  },
  {
    n: "06",
    t: "Dock & Door Support",
    img: IMG.dock,
    d: "Servicing and maintenance support for industrial dock equipment and doors, keeping loading bays operational.",
    pts: ["Dock leveler servicing", "Industrial door servicing", "Preventive checks", "Repair support"],
  },
];
