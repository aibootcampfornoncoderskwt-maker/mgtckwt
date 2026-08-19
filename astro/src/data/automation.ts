// Central content model for the Automation Technology section. One
// entry here drives the landing page's category cards, the header
// mega-menu, the footer links, and every field on the corresponding
// src/pages/automation-technology/[slug].astro page — nothing about a
// category is hard-coded into a page template.
//
// Content-honesty constraint (see project brief): no manufacturer
// names, model numbers, certifications, distributor/partner claims,
// stock/availability claims, or invented specifications anywhere in
// this file. Every description uses neutral, capability-level language
// ("solutions for…", "can be integrated with…", "contact MGTC to
// discuss requirements").

import { IMG } from "./images";

export interface AutomationCategory {
  slug: string;
  name: string;
  shortDescription: string;
  overview: string;
  img: string;
  imageAlt: string;
  capabilities: string[];
  applications: string[];
  integrations: string[];
  industries: string[];
  related: string[]; // slugs of other AutomationCategory entries
  seoTitle: string;
  seoDescription: string;
  ctaText: string;
}

export const AUTOMATION_CATEGORIES: AutomationCategory[] = [
  {
    slug: "io-systems",
    name: "I/O Systems",
    shortDescription: "Distributed and remote I/O for connecting field devices into a control system.",
    overview:
      "I/O systems form the connection layer between field devices and a control system, handling digital and analog signals from sensors, switches, drives and actuators. MGTC supports distributed and remote I/O arrangements designed to bring field-level signals into a control cabinet or panel cleanly, with modular expansion as a facility's monitoring and control needs grow.",
    img: IMG.autoIO,
    imageAlt: "Modular industrial I/O rack mounted in a control cabinet with field wiring connections",
    capabilities: [
      "Distributed I/O for signals spread across a facility",
      "Remote I/O for equipment located away from the main control cabinet",
      "Digital and analog signal handling",
      "Modular expansion as point-count requirements grow",
      "Control-cabinet-ready terminal and wiring layouts",
    ],
    applications: [
      "Field-device connectivity across production lines",
      "Industrial monitoring of temperature, pressure and level signals",
      "Control-cabinet integration for new or expanding systems",
      "Retrofitting monitoring points onto existing equipment",
    ],
    integrations: [
      "Can be integrated with existing control cabinets and panels",
      "Designed to work alongside industrial controllers and PLCs",
      "Can feed signal data through to HMI and SCADA-style visualization",
      "Compatible with common industrial wiring practices",
    ],
    industries: ["Manufacturing", "Warehousing & logistics", "Utilities & facilities", "Process industries"],
    related: ["controllers", "sensor-actuator-boxes", "industrial-ethernet-switches"],
    seoTitle: "Industrial I/O Systems in Kuwait | MGTC Automation Technology",
    seoDescription: "Distributed and remote I/O solutions for connecting field devices and signals into industrial control systems in Kuwait.",
    ctaText: "Discuss an I/O Systems Requirement",
  },
  {
    slug: "controllers",
    name: "Controllers",
    shortDescription: "Industrial and PLC-based control for machines, processes and coordinated sequences.",
    overview:
      "Industrial controllers are the decision-making core of an automated system — coordinating machine sequences, process logic and motion. MGTC supports PLC-based control architectures scaled to the application, from a single machine controller to a system spanning multiple coordinated processes, with monitoring and diagnostics built into the wider architecture.",
    img: IMG.autoControllers,
    imageAlt: "Rack-mounted industrial controller modules inside a control cabinet with status indicator lights and wiring",
    capabilities: [
      "Industrial controller and PLC-based control architecture",
      "Machine-level and process-level control",
      "Motion and sequence coordination across connected equipment",
      "Scalable architecture for single-machine or multi-process systems",
      "Diagnostics and status monitoring as part of the wider system",
    ],
    applications: [
      "Machine control for production and packaging equipment",
      "Process control across connected production stages",
      "Sequence coordination between multiple machines",
      "System upgrades and control-architecture modernization",
    ],
    integrations: [
      "Designed to work with distributed and remote I/O systems",
      "Can be integrated with HMI panels for operator visualization",
      "Supports connection into industrial Ethernet networks",
      "Can be coordinated with edge devices for local data handling",
    ],
    industries: ["Manufacturing", "Process industries", "Material handling systems", "Facility automation"],
    related: ["io-systems", "engineering-tools", "touch-panels-hmi"],
    seoTitle: "Industrial Controllers & PLC-Based Control | MGTC Automation Technology",
    seoDescription: "Industrial controller and PLC-based control solutions for machine, process and sequence coordination in Kuwait.",
    ctaText: "Discuss a Controller Requirement",
  },
  {
    slug: "engineering-tools",
    name: "Engineering Tools",
    shortDescription: "Configuration, programming, commissioning and diagnostic support across a system's lifecycle.",
    overview:
      "Engineering tools support an automation system across its working life — from initial configuration and programming through commissioning, diagnostics and ongoing maintenance. MGTC supports the engineering and documentation work that keeps a system serviceable over time, without assuming any particular proprietary software is bundled or licensed as part of a supply.",
    img: IMG.autoEngineering,
    imageAlt: "Engineer reviewing a ladder-logic program on a tablet beside an open control cabinet during commissioning",
    capabilities: [
      "System configuration support",
      "Programming support for controllers and connected devices",
      "Commissioning assistance for new or upgraded systems",
      "Diagnostic support during troubleshooting",
      "Documentation and lifecycle recordkeeping",
    ],
    applications: [
      "New system commissioning",
      "Programming updates to existing control logic",
      "Diagnostics during unplanned downtime",
      "Long-term maintenance and documentation upkeep",
    ],
    integrations: [
      "Applies across controllers, I/O systems and HMI panels",
      "Supports engineering work on edge devices and network equipment",
      "Can be coordinated with a facility's existing maintenance planning",
    ],
    industries: ["Manufacturing", "Process industries", "Facility engineering teams", "Systems integrators"],
    related: ["controllers", "touch-panels-hmi", "edge-devices-ipcs"],
    seoTitle: "Engineering, Commissioning & Diagnostic Support | MGTC Automation Technology",
    seoDescription: "Configuration, programming, commissioning and diagnostic support for industrial automation systems in Kuwait.",
    ctaText: "Discuss an Engineering Support Requirement",
  },
  {
    slug: "touch-panels-hmi",
    name: "Touch Panels (HMI)",
    shortDescription: "Operator visualization, process status and alarm handling through industrial touch panels.",
    overview:
      "Human-machine interface (HMI) touch panels give operators direct visibility into process status, alarms and control functions at the machine or line. MGTC supports HMI panel integration designed for industrial usability — clear status display, straightforward alarm handling and control interfaces suited to real operating conditions.",
    img: IMG.autoHMI,
    imageAlt: "Industrial HMI touch panel mounted on process equipment, displaying a status and control screen",
    capabilities: [
      "Operator visualization of process and machine status",
      "Alarm handling and status indication",
      "Control interfaces for operator input",
      "Industrial-usability panel layouts",
      "Data display for production and process values",
    ],
    applications: [
      "Machine-level operator control panels",
      "Process status displays for production lines",
      "Alarm and event visualization",
      "Panel upgrades and replacement for aging interfaces",
    ],
    integrations: [
      "Designed to work with industrial controllers and PLCs",
      "Can display data sourced from I/O systems",
      "Can be coordinated with edge devices for extended data handling",
    ],
    industries: ["Manufacturing", "Process industries", "Material handling systems", "Utilities & facilities"],
    related: ["controllers", "engineering-tools", "edge-devices-ipcs"],
    seoTitle: "Industrial HMI Touch Panels | MGTC Automation Technology",
    seoDescription: "HMI touch panel solutions for operator visualization, process status and alarm handling in industrial environments in Kuwait.",
    ctaText: "Discuss an HMI Panel Requirement",
  },
  {
    slug: "sensor-actuator-boxes",
    name: "Sensor/Actuator Boxes",
    shortDescription: "Field-level distribution boxes that reduce cabling and simplify sensor/actuator connections.",
    overview:
      "Sensor/actuator distribution boxes bring field-level connectivity closer to the equipment itself, reducing long individual cable runs back to the control cabinet. MGTC supports machine-mounted distribution solutions designed for industrial environments, with diagnostic support to help identify field-level faults quickly.",
    img: IMG.autoSensor,
    imageAlt: "Machine-mounted sensor and actuator junction boxes with multiple field cable gland connections",
    capabilities: [
      "Field-level connectivity close to machines and equipment",
      "Sensor signal distribution",
      "Actuator connection points",
      "Reduced cabling back to the main control cabinet",
      "Machine-mounted installation options",
    ],
    applications: [
      "Sensor-dense machine areas",
      "Actuator distribution on production equipment",
      "Cabling simplification on retrofit projects",
      "Field-level diagnostics and fault isolation",
    ],
    integrations: [
      "Designed to connect back into I/O systems and controllers",
      "Can be part of a wider industrial network architecture",
      "Supports diagnostic visibility at the field level",
    ],
    industries: ["Manufacturing", "Material handling systems", "Process industries", "Warehousing & logistics"],
    related: ["io-systems", "industrial-ethernet-switches", "controllers"],
    seoTitle: "Sensor & Actuator Distribution Boxes | MGTC Automation Technology",
    seoDescription: "Field-level sensor and actuator distribution box solutions for reduced cabling and simplified connectivity in Kuwait.",
    ctaText: "Discuss a Sensor/Actuator Box Requirement",
  },
  {
    slug: "industrial-ethernet-switches",
    name: "Industrial Ethernet Switches",
    shortDescription: "Managed and unmanaged switching built for reliable industrial network connectivity.",
    overview:
      "Industrial Ethernet switches carry the network traffic that connects controllers, I/O, HMI panels and edge devices together. MGTC supports managed and unmanaged switching solutions selected for industrial network reliability — including segmentation and diagnostic visibility — and suited to harsh-environment installation conditions.",
    img: IMG.autoSwitches,
    imageAlt: "Rack-mounted industrial Ethernet switch with multiple patch cables connected and port status lights lit",
    capabilities: [
      "Managed and unmanaged switching options",
      "Industrial-grade network reliability",
      "Network segmentation support",
      "Diagnostic visibility into network status",
      "Harsh-environment installation suitability",
    ],
    applications: [
      "Control-system network connectivity",
      "Segmentation between production zones",
      "Network upgrades for expanding automation systems",
      "Reliable connectivity in demanding plant environments",
    ],
    integrations: [
      "Connects controllers, I/O systems, HMI panels and edge devices",
      "Can be part of a segmented, structured plant network",
      "Supports diagnostic monitoring alongside engineering tools",
    ],
    industries: ["Manufacturing", "Process industries", "Utilities & facilities", "Material handling systems"],
    related: ["sensor-actuator-boxes", "edge-devices-ipcs", "io-systems"],
    seoTitle: "Industrial Ethernet Switches | MGTC Automation Technology",
    seoDescription: "Managed and unmanaged industrial Ethernet switching solutions for reliable automation network connectivity in Kuwait.",
    ctaText: "Discuss a Network Switching Requirement",
  },
  {
    slug: "edge-devices-ipcs",
    name: "Edge Devices (IPCs)",
    shortDescription: "Industrial PCs for local data handling, visualization and machine connectivity at the edge.",
    overview:
      "Edge devices and industrial PCs (IPCs) bring processing closer to the machine — handling local data, visualization and connectivity without relying solely on a central system. MGTC supports edge device integration for applications that benefit from local data handling and monitoring alongside a facility's wider automation architecture.",
    img: IMG.autoIPC,
    imageAlt: "Fanless industrial edge PC with a finned heatsink enclosure, DIN-rail mounted inside a control cabinet",
    capabilities: [
      "Industrial PC (IPC) hardware for demanding environments",
      "Edge data processing close to the machine",
      "Local data handling and short-term storage",
      "Machine connectivity and monitoring",
      "Visualization support at the edge",
    ],
    applications: [
      "Local monitoring and visualization at the machine",
      "Edge data processing ahead of a central system",
      "Machine connectivity in retrofit projects",
      "Supporting applications where local processing reduces network load",
    ],
    integrations: [
      "Can be integrated with controllers, HMI panels and network switching",
      "Designed to work alongside I/O systems for local data handling",
      "Can be coordinated with engineering tools for configuration and diagnostics",
    ],
    industries: ["Manufacturing", "Process industries", "Material handling systems", "Facility automation"],
    related: ["controllers", "touch-panels-hmi", "industrial-ethernet-switches"],
    seoTitle: "Industrial Edge Devices & IPCs | MGTC Automation Technology",
    seoDescription: "Industrial PC (IPC) and edge device solutions for local data handling, visualization and machine connectivity in Kuwait.",
    ctaText: "Discuss an Edge Device Requirement",
  },
];

export function getAutomationCategory(slug: string): AutomationCategory | undefined {
  return AUTOMATION_CATEGORIES.find((c) => c.slug === slug);
}

export function getRelatedCategories(category: AutomationCategory): AutomationCategory[] {
  return category.related.map((slug) => getAutomationCategory(slug)).filter((c): c is AutomationCategory => Boolean(c));
}
