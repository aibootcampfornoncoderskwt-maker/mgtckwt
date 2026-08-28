// Local, self-hosted replacements for the original image.qwenlm.ai URLs.
// Every file below was downloaded, verified (valid PNG, correct byte
// size), and archived unmodified under src/assets/images/. These paths
// are no longer served directly — they're only used as lookup keys
// (via toOptimizedBase()) into the AVIF/WebP/PNG variants that
// scripts/optimize-images.py generates from those archived originals
// into public/images/optimized/. Never render <img src={IMG.x}> as-is;
// use <OptimizedImage src={IMG.x}> (or toOptimizedBase() directly from
// client scripts) instead.
export const IMG = {
  hero: "/images/hero.png",
  solMaterial: "/images/solutions-material-handling.png",
  solService: "/images/solutions-service-maintenance.png",
  solParts: "/images/solutions-spare-parts.png",
  solFacility: "/images/solutions-facility-warehouse.png",
  svcBMS: "/images/service-building-management.png",
  svcDockDoor: "/images/service-dock-door.png",
  svcForkliftRepair: "/images/service-forklift-repair.png",
  partsTyreLineup: "/images/parts-industrial-tyres.png",
  partsForkliftAssortment: "/images/parts-forklift-assortment.png",
  partsBatteryGrid: "/images/parts-battery-grid.png",
  partsChargerBay: "/images/parts-charger-bay.png",
  eqForklift: "/images/equipment-electric-forklift.png",
  eqForkliftLPG: "/images/equipment-lpg-forklift.png",
  svcConveyorInstallation: "/images/service-conveyor-installation.png",
  eqForkliftElectricCounterbalance: "/images/equipment-electric-counterbalance.png",
  eqForkliftIC: "/images/equipment-ic-forklift.png",
  eqReach: "/images/equipment-reach-truck.png",
  eqTriLateral: "/images/equipment-tri-lateral-stacker.png",
  eqStacker: "/images/equipment-stacker.png",
  eqPallet: "/images/equipment-pallet-truck.png",
  eqPalletHand: "/images/equipment-hand-pallet-truck.png",
  eqPicker: "/images/equipment-order-picker.png",
  eqScissor: "/images/equipment-scissor-lift.png",
  svcPreventive: "/images/service-preventive-maintenance.png",
  svcRepair: "/images/service-repair.png",
  partsBattery: "/images/parts-battery.png",
  partsCharger: "/images/parts-charger.png",
  partsTyre: "/images/parts-tyre.png",
  partsComponents: "/images/parts-components.png",
  rental: "/images/rental-fleet.png",
  indCold: "/images/industry-cold-storage.png",
  indManufacturing: "/images/industry-manufacturing.png",
  dock: "/images/industry-dock-logistics.png",
  whsConveyor: "/images/warehouse-conveyor.png",
  whsCctv: "/images/warehouse-cctv.png",
  whsPvc: "/images/warehouse-pvc-curtains.png",
  autoIO: "/images/automation-io-systems.png",
  autoControllers: "/images/automation-controllers.png",
  autoEngineering: "/images/automation-engineering-tools.png",
  autoHMI: "/images/automation-touch-panels-hmi.png",
  autoSensor: "/images/automation-sensor-actuator-boxes.png",
  autoSwitches: "/images/automation-industrial-ethernet-switches.png",
  autoIPC: "/images/automation-edge-devices-ipcs.png",
  autoHero: "/images/automation-hero.png",
  heroMaterialHandling: "/images/hero-material-handling.png",
  heroWarehouseAutomation: "/images/hero-warehouse-automation.png",
  heroAfterSalesService: "/images/hero-after-sales-service.png",
} as const;

/** "/images/hero.png" -> "/images/optimized/hero" */
export function toOptimizedBase(imgPath: string): string {
  const name = imgPath.replace(/^\/images\//, "").replace(/\.png$/, "");
  return `/images/optimized/${name}`;
}
