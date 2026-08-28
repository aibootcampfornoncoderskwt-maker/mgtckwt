import { IMG } from "./images";

export interface Product {
  slug: string;
  title: string;
  cat: string;
  tags: string[];
  img: string;
  short: string;
  overview: string;
  apps: string[];
  related: string[];
}

export const PRODUCTS: Product[] = [
  {
    slug: "diesel-forklifts",
    title: "Diesel Forklifts",
    cat: "Forklifts",
    tags: ["forklifts"],
    img: IMG.eqForklift,
    short: "Counterbalance diesel forklifts for outdoor yards, loading bays and heavy-duty transport.",
    overview:
      "Diesel counterbalance forklifts remain the workhorse of outdoor and heavy-duty material handling. MGTC supplies diesel forklift options for operations that need dependable lifting and transport across yards, docks and open storage areas — backed by service and spare parts support.",
    apps: ["Outdoor yards and depots", "Loading and unloading bays", "Building and construction materials", "Ports and logistics hubs"],
    related: ["lpg-petrol-forklift-trucks", "electric-counterbalance-trucks", "internal-combustion-forklifts"],
  },
  {
    slug: "lpg-petrol-forklift-trucks",
    title: "LPG / Petrol Forklift Trucks",
    cat: "Forklifts",
    tags: ["forklifts"],
    img: IMG.eqForkliftLPG,
    short: "LPG and petrol forklift trucks offering flexible indoor–outdoor operation.",
    overview:
      "LPG and petrol powered forklift trucks balance power and flexibility for operations that move between indoor and outdoor areas. MGTC supports LPG forklift requirements together with servicing and parts coverage for these trucks.",
    apps: [
      "Mixed indoor / outdoor operations",
      "Distribution and wholesale facilities",
      "Manufacturing support",
      "General pallet handling",
    ],
    related: ["diesel-forklifts", "internal-combustion-forklifts", "electric-counterbalance-trucks"],
  },
  {
    slug: "internal-combustion-forklifts",
    title: "Internal Combustion Forklifts",
    cat: "Forklifts",
    tags: ["forklifts"],
    img: IMG.eqForkliftIC,
    short: "IC counterbalance trucks for demanding lifting and transport tasks.",
    overview:
      "Internal combustion counterbalance forklifts cover a wide range of lifting and transport requirements where electric trucks are not preferred. MGTC supports IC forklift supply alongside maintenance and spare parts for continued operation.",
    apps: ["Heavy transport applications", "Outdoor storage areas", "Industrial yards", "Continuous shift operations"],
    related: ["diesel-forklifts", "lpg-petrol-forklift-trucks", "electric-reach-trucks"],
  },
  {
    slug: "electric-counterbalance-trucks",
    title: "Electric Counterbalance Trucks",
    cat: "Electric Equipment",
    tags: ["forklifts", "electric"],
    img: IMG.eqForkliftElectricCounterbalance,
    short: "Electric counterbalance forklifts for quiet, emission-free indoor operation.",
    overview:
      "Electric counterbalance trucks deliver familiar forklift capability without exhaust emissions — suited to indoor warehouses, food-grade environments and mixed fleets that value quiet, clean operation.",
    apps: ["Indoor warehousing", "Food and beverage facilities", "Clean-environment operations", "General pallet handling"],
    related: ["electric-reach-trucks", "electric-stackers", "diesel-forklifts"],
  },
  {
    slug: "electric-reach-trucks",
    title: "Electric Reach Trucks",
    cat: "Reach Trucks",
    tags: ["reach", "electric"],
    img: IMG.eqReach,
    short: "Reach trucks for narrow aisles and high racking.",
    overview:
      "Electric reach trucks are built for high racking and narrow aisle operations, combining a compact chassis with extended reach for deep pallet positions. A core option for high-density warehouse storage.",
    apps: ["High-level racking", "Narrow aisle storage", "High-density warehouses", "Pallet-in-rack operations"],
    related: ["electric-tri-lateral-stackers", "electric-counterbalance-trucks", "electric-high-lift-order-pickers"],
  },
  {
    slug: "electric-tri-lateral-stackers",
    title: "Electric Tri-Lateral Stackers / VNA",
    cat: "Reach Trucks",
    tags: ["reach", "stackers", "electric"],
    img: IMG.eqTriLateral,
    short: "Very narrow aisle tri-lateral stackers for high-density storage.",
    overview:
      "Tri-lateral stackers operate in very narrow aisle configurations, supporting high-density storage while keeping access to individual pallet positions. A strong option where warehouse space is at a premium.",
    apps: ["Very narrow aisle (VNA) racking", "High-density storage", "Space-constrained warehouses", "High-level picking and storage"],
    related: ["electric-reach-trucks", "electric-stackers", "electric-high-lift-order-pickers"],
  },
  {
    slug: "electric-stackers",
    title: "Electric Stackers",
    cat: "Stackers",
    tags: ["stackers", "electric"],
    img: IMG.eqStacker,
    short: "Electric stackers for lifting, stacking and short-distance transport.",
    overview:
      "Electric stackers handle lifting and stacking tasks in block stacking areas, mezzanines and production support zones — available in pedestrian and ride-on configurations to suit the operation.",
    apps: ["Block stacking areas", "Mezzanine levels", "Production line support", "Retail and wholesale stores"],
    related: ["electric-pedestrian-pallet-trucks", "electric-reach-trucks", "hand-pallet-jacks"],
  },
  {
    slug: "electric-pedestrian-pallet-trucks",
    title: "Electric Pedestrian Pallet Trucks",
    cat: "Pallet Trucks",
    tags: ["pallet", "electric"],
    img: IMG.eqPallet,
    short: "Walkie electric pallet trucks for efficient horizontal transport.",
    overview:
      "Electric pedestrian pallet trucks reduce physical effort across horizontal transport tasks — dock-to-storage moves, replenishment and dispatch preparation — with simple walk-behind control.",
    apps: ["Dock-to-storage transport", "Dispatch preparation", "Replenishment routes", "Retail backrooms"],
    related: ["hand-pallet-jacks", "electric-stackers", "electric-counterbalance-trucks"],
  },
  {
    slug: "hand-pallet-jacks",
    title: "Hand Pallet Trucks",
    cat: "Pallet Trucks",
    tags: ["pallet"],
    img: IMG.eqPalletHand,
    short: "Manual hand pallet jacks — dependable, low-maintenance pallet movement.",
    overview:
      "Hand pallet jacks remain the simplest and most economical way to move pallets over short distances. MGTC supplies hand pallet jacks and supports them with service components and parts.",
    apps: ["Short-distance pallet moves", "Delivery vehicles", "Small stores and stockrooms", "Backup handling equipment"],
    related: ["electric-pedestrian-pallet-trucks", "electric-stackers", "electric-counterbalance-trucks"],
  },
  {
    slug: "electric-high-lift-order-pickers",
    title: "Electric High Lift Order Pickers",
    cat: "Order Picking",
    tags: ["picking", "electric"],
    img: IMG.eqPicker,
    short: "High-level order picking trucks that bring the operator to the pick face.",
    overview:
      "Electric high lift order pickers support multi-level order fulfilment by elevating the operator to the stock position. Suitable for picking operations where access to higher rack levels is routine.",
    apps: ["Multi-level order picking", "Order fulfilment operations", "High-throughput picking", "Case-level selection"],
    related: ["electric-reach-trucks", "electric-tri-lateral-stackers", "electric-pedestrian-pallet-trucks"],
  },
  {
    slug: "electric-platform-scissor-lifts",
    title: "Electric Platform Scissor Lifts",
    cat: "Access Equipment",
    tags: ["access", "electric"],
    img: IMG.eqScissor,
    short: "Electric scissor lift platforms for safe working at height.",
    overview:
      "Electric platform scissor lifts provide stable elevated working platforms for maintenance, installation and stock access tasks inside facilities — supporting safe, controlled work at height.",
    apps: ["Elevated maintenance work", "Installation tasks", "Stock access at height", "Facility upkeep"],
    related: ["electric-high-lift-order-pickers", "electric-stackers", "electric-counterbalance-trucks"],
  },
];

export function getProduct(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}
