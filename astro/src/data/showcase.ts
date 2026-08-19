export interface ShowcaseItem {
  slug: string;
  tab: string;
  uses: string[];
}

export const SHOWCASE: ShowcaseItem[] = [
  {
    slug: "electric-counterbalance-trucks",
    tab: "Forklifts",
    uses: ["Indoor / outdoor transport", "Loading & unloading", "General warehouse movement"],
  },
  { slug: "electric-reach-trucks", tab: "Reach Trucks", uses: ["High racking", "Narrow aisles", "High-density storage"] },
  { slug: "electric-stackers", tab: "Stackers", uses: ["Pallet stacking", "Block stacking areas", "Light–medium duty lifts"] },
  { slug: "electric-pedestrian-pallet-trucks", tab: "Pallet Trucks", uses: ["Horizontal transport", "Loading docks", "Retail backrooms"] },
  {
    slug: "electric-high-lift-order-pickers",
    tab: "Order Pickers",
    uses: ["Multi-level picking", "Order fulfilment", "High-throughput picking"],
  },
  {
    slug: "electric-platform-scissor-lifts",
    tab: "Scissor Lifts",
    uses: ["Elevated maintenance", "Installation work", "Safe access at height"],
  },
];

export interface FilterOption {
  id: string;
  label: string;
}

export const FILTERS: FilterOption[] = [
  { id: "all", label: "All Equipment" },
  { id: "forklifts", label: "Forklifts" },
  { id: "electric", label: "Electric Equipment" },
  { id: "stackers", label: "Stackers" },
  { id: "pallet", label: "Pallet Trucks" },
  { id: "reach", label: "Reach Trucks" },
  { id: "picking", label: "Order Picking" },
  { id: "access", label: "Access Equipment" },
];
