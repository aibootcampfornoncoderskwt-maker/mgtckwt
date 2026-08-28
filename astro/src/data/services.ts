import { IMG } from "./images";

export interface Service {
  slug: string;
  title: string;
  group: string;
  img: string;
  intro: string;
  covers: string[];
  apps: string[];
  related: string[];
}

export const SERVICES: Service[] = [
  {
    slug: "forklift-service",
    title: "Forklift Service & Repair",
    group: "Forklift Services",
    img: IMG.svcForkliftRepair,
    intro:
      "MGTC provides servicing and repair support for electric, diesel and LPG forklifts — helping operations keep their fleets available and productive.",
    covers: [
      "Fault diagnosis and troubleshooting",
      "Mechanical and electrical repairs",
      "Component replacement with suitable parts",
      "Service coverage for electric, diesel and LPG trucks",
    ],
    apps: ["Warehouse and logistics fleets", "Industrial and manufacturing sites", "Commercial facilities"],
    related: ["preventive-maintenance", "equipment-repair", "dock-door-service"],
  },
  {
    slug: "preventive-maintenance",
    title: "Preventive Maintenance",
    group: "Forklift Services",
    img: IMG.svcPreventive,
    intro: "Scheduled servicing intended to reduce unexpected operational interruptions and extend dependable equipment life.",
    covers: [
      "Planned maintenance scheduling",
      "Inspection of key wear components",
      "Fluids, filters and consumable checks",
      "Fleet-wide servicing support",
    ],
    apps: ["Scheduled fleet servicing", "Operations with high equipment uptime needs", "Facilities standardising maintenance"],
    related: ["forklift-service", "equipment-repair"],
  },
  {
    slug: "equipment-repair",
    title: "Equipment Repair",
    group: "Forklift Services",
    img: IMG.solService,
    intro: "Repair support for material handling equipment beyond forklifts — stackers, pallet trucks and related warehouse equipment.",
    covers: ["Fault assessment", "Mechanical and electrical repair", "Parts sourcing support", "Return-to-service coordination"],
    apps: ["Stackers and pallet trucks", "Warehouse support equipment", "Material handling fleets"],
    related: ["forklift-service", "preventive-maintenance", "conveyor-installation"],
  },
  {
    slug: "conveyor-installation",
    title: "Warehouse Conveyor Installation",
    group: "Industrial Services",
    img: IMG.svcConveyorInstallation,
    intro:
      "Supply and installation of warehouse conveyor systems supporting the movement of goods between receiving, storage and dispatch.",
    covers: [
      "Conveyor layout discussion",
      "Supply of conveyor sections and components",
      "Installation and alignment",
      "Integration with existing warehouse flow",
    ],
    apps: ["Distribution centres", "Production-to-storage transfer", "Dispatch and sortation areas"],
    related: ["dock-door-service", "building-management-systems", "equipment-repair"],
  },
  {
    slug: "dock-door-service",
    title: "Industrial Dock & Door Service",
    group: "Industrial Services",
    img: IMG.svcDockDoor,
    intro: "Servicing and maintenance support for industrial dock equipment and doors, keeping loading bays operational.",
    covers: ["Dock leveler inspection and servicing", "Industrial door servicing", "Preventive checks", "Dock area repair support"],
    apps: ["Loading docks and bays", "Distribution facilities", "Industrial warehouses"],
    related: ["conveyor-installation", "forklift-service", "pvc-curtains"],
  },
  {
    slug: "cctv-security",
    title: "CCTV & Security Systems",
    group: "Industrial Services",
    img: IMG.whsCctv,
    intro: "Surveillance and security system solutions for warehouses, facilities and commercial sites.",
    covers: [
      "Camera system design and placement",
      "CCTV infrastructure installation",
      "Recording and monitoring setup",
      "Ongoing security system support",
    ],
    apps: ["Warehouses and yards", "Commercial facilities", "Perimeter and interior coverage"],
    related: ["building-management-systems", "conveyor-installation", "dock-door-service"],
  },
  {
    slug: "building-management-systems",
    title: "Building Management Systems",
    group: "Industrial Services",
    img: IMG.svcBMS,
    intro: "Smart building monitoring and management solutions supporting day-to-day facility operations.",
    covers: ["System scope review", "BMS installation support", "Monitoring of building services", "Integration with facility operations"],
    apps: ["Commercial buildings", "Industrial facilities", "Facility management teams"],
    related: ["cctv-security", "conveyor-installation", "dock-door-service"],
  },
  {
    slug: "pvc-curtains",
    title: "PVC Cold Room Curtains",
    group: "Industrial Services",
    img: IMG.whsPvc,
    intro: "PVC strip curtains for cold rooms and industrial facilities — temperature separation, dust control and traffic zoning.",
    covers: ["Measurement and layout", "Supply of strip curtain systems", "Installation", "Replacement strips and support"],
    apps: ["Cold rooms and freezers", "Food storage facilities", "Industrial doorways and zoning"],
    related: ["dock-door-service", "cctv-security", "building-management-systems"],
  },
];

export function getService(slug: string): Service | undefined {
  return SERVICES.find((s) => s.slug === slug);
}
