import {
  AMBIENCE_LIMIT,
  AMBIENCE_TAX_STEP,
  BUILDINGS,
  EXTRACTION_TYPES,
  NEIGHBOR_EFFECTS,
  TERRAIN_AMBIENCE_RADIUS,
  WORKSHOP_BONUS_MAX,
  WORKSHOP_BONUS_PER_HOUSE,
} from './catalog';
import { getTileIndex, inBounds } from './mapGen';
import { getBuildingCenter } from './pathfinding';
import { AmbienceSource, BuildingType, PlacedBuilding, WorldState } from './types';

function isWithin(a: { x: number; y: number }, b: { x: number; y: number }, radius: number): boolean {
  return Math.hypot(a.x - b.x, a.y - b.y) <= radius;
}

/** A building affects its neighbours while it can work: on the road and not exhausted. */
function isActiveSource(world: WorldState, b: PlacedBuilding): boolean {
  if (!b.roadConnected) return false;
  if (!EXTRACTION_TYPES.has(b.type)) return true;
  return (world.tiles[getTileIndex(b.x, b.y, world.width)]?.reserve ?? 0) > 0;
}

/** True when standing trees or water are close enough to be seen from the house. */
function hasNatureNearby(world: WorldState, house: PlacedBuilding): boolean {
  const r = TERRAIN_AMBIENCE_RADIUS;
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const x = house.x + dx;
      const y = house.y + dy;
      if (dx * dx + dy * dy > r * r || !inBounds(x, y, world.width, world.height)) continue;
      const tile = world.tiles[getTileIndex(x, y, world.width)];
      if (tile.buildingId !== null || tile.isRoad) continue;
      if (tile.terrain === 'water' || tile.terrain === 'forest') return true;
    }
  }
  return false;
}

/** Everything that adds to or takes from a house's ambience. Each building type counts once. */
export function getAmbienceSources(world: WorldState, house: PlacedBuilding): AmbienceSource[] {
  const center = getBuildingCenter(house);
  const seen = new Set<BuildingType>();
  const sources: AmbienceSource[] = [];
  for (const b of world.buildings) {
    const effect = NEIGHBOR_EFFECTS[b.type];
    if (!effect || seen.has(b.type) || !isWithin(center, getBuildingCenter(b), effect.radius)) continue;
    if (!isActiveSource(world, b)) continue;
    seen.add(b.type);
    sources.push({ type: b.type, label: BUILDINGS[b.type].name, points: effect.ambience });
  }
  if (hasNatureNearby(world, house)) sources.push({ label: 'Agua o bosque', points: 1 });
  return sources;
}

export function getAmbienceTaxMultiplier(ambience: number): number {
  const capped = Math.min(AMBIENCE_LIMIT, Math.max(-AMBIENCE_LIMIT, ambience));
  return 1 + capped * AMBIENCE_TAX_STEP;
}

/** Extra production speed a workshop gets from inhabited houses inside its own radius. */
export function getWorkshopBonus(world: WorldState, workshop: PlacedBuilding): number {
  const effect = NEIGHBOR_EFFECTS[workshop.type];
  if (!effect || !BUILDINGS[workshop.type].produces) return 0;
  const center = getBuildingCenter(workshop);
  const houses = world.buildings.filter(
    (b) =>
      BUILDINGS[b.type].isHousing &&
      b.residents >= 1 &&
      isWithin(center, getBuildingCenter(b), effect.radius),
  ).length;
  return Math.min(WORKSHOP_BONUS_MAX, houses * WORKSHOP_BONUS_PER_HOUSE);
}

export function hasFireRiskNearby(world: WorldState, target: PlacedBuilding): boolean {
  const center = getBuildingCenter(target);
  return world.buildings.some((b) => {
    const effect = NEIGHBOR_EFFECTS[b.type];
    return Boolean(
      b.id !== target.id &&
        effect?.fireRisk &&
        isActiveSource(world, b) &&
        isWithin(center, getBuildingCenter(b), effect.radius),
    );
  });
}

/** Houses whose ambience would change if a building of this type stood at (x, y). */
export function getHousesAffectedBy(
  world: WorldState,
  type: BuildingType,
  x: number,
  y: number,
): PlacedBuilding[] {
  const effect = NEIGHBOR_EFFECTS[type];
  if (!effect) return [];
  const offset = (BUILDINGS[type].size - 1) * 0.5;
  const center = { x: x + offset, y: y + offset };
  return world.buildings.filter(
    (b) =>
      BUILDINGS[b.type].isHousing &&
      isWithin(center, getBuildingCenter(b), effect.radius) &&
      !getAmbienceSources(world, b).some((source) => source.type === type),
  );
}
