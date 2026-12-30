import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDINGS } from './catalog';
import { createBuildingRecord, createStarterWorld, getTileIndex } from './mapGen';
import {
  getAmbienceTaxMultiplier,
  getHousesAffectedBy,
  hasFireRiskNearby,
} from './neighborhood';
import { canUpgradeHouse, recomputeStaticStatuses, stepSimulation } from './simulation';
import { BuildingType, WorldState } from './types';

/** Starter colony stripped to bare grass with one road along row 10. */
function emptyValley(): WorldState {
  const world = createStarterWorld(11701);
  world.buildings = [];
  world.carts = [];
  world.citizens = [];
  for (const tile of world.tiles) {
    tile.terrain = 'grass';
    tile.buildingId = null;
    tile.isRoad = tile.y === 10;
    tile.reserve = 0;
  }
  return world;
}

/** Puts a building on the row above the road, without costs or terrain rules. */
function put(world: WorldState, type: BuildingType, x: number, y = 9) {
  const size = BUILDINGS[type].size;
  const b = createBuildingRecord(world.nextBuildingId++, type, x, size === 2 ? y - 1 : y, 0);
  world.buildings.push(b);
  for (let dy = 0; dy < size; dy++) {
    for (let dx = 0; dx < size; dx++) {
      world.tiles[getTileIndex(b.x + dx, b.y + dy, world.width)].buildingId = b.id;
    }
  }
  return b;
}

test('house ambience adds one effect per building type, only within its radius', () => {
  const world = emptyValley();
  const house = put(world, 'house_liberti', 10);
  put(world, 'fountain', 9);
  put(world, 'fountain', 11);
  put(world, 'pottery', 13);
  put(world, 'mill', 16); // Too far to matter.
  recomputeStaticStatuses(world);
  assert.equal(house.ambience, 1 - 2);

  // Standing trees or water add one point; a built-over tile does not.
  world.tiles[getTileIndex(10, 7, world.width)].terrain = 'forest';
  recomputeStaticStatuses(world);
  assert.equal(house.ambience, 0);
});

test('a building off the road has no effect on its neighbours', () => {
  const world = emptyValley();
  const house = put(world, 'house_liberti', 10);
  const fountain = put(world, 'fountain', 10, 8);
  recomputeStaticStatuses(world);
  assert.equal(fountain.roadConnected, false);
  assert.equal(house.ambience, 0);
});

test('each ambience point moves house taxes 10%, capped at 40%', () => {
  assert.equal(getAmbienceTaxMultiplier(0), 1);
  assert.equal(getAmbienceTaxMultiplier(2), 1.2);
  assert.equal(getAmbienceTaxMultiplier(9), 1.4);
  assert.equal(getAmbienceTaxMultiplier(-9), 0.6);

  const world = emptyValley();
  const house = put(world, 'house_liberti', 10);
  house.residents = 8;
  recomputeStaticStatuses(world);
  const plain = world.taxPerMin;
  put(world, 'pottery', 12);
  recomputeStaticStatuses(world);
  assert.ok(Math.abs(world.taxPerMin - plain * 0.8) < 1e-9);
});

test('a house only upgrades with ambience 0 or better', () => {
  const world = emptyValley();
  const house = put(world, 'house_liberti', 10);
  put(world, 'fountain', 9);
  const market = put(world, 'market', 14);
  market.marketStock.bread = 5;
  put(world, 'pottery', 12);
  put(world, 'mill', 8);
  recomputeStaticStatuses(world);
  assert.equal(house.hasMarket && house.hasBread && house.hasWater, true);
  assert.ok(house.ambience < 0);
  assert.equal(house.upgradeReady, false);
  assert.match(canUpgradeHouse(world, house).reason ?? '', /Ambiente/);
});

test('workshops gain 10% per inhabited house next door, up to 30%', () => {
  const world = emptyValley();
  const mill = put(world, 'mill', 10);
  recomputeStaticStatuses(world);
  assert.equal(mill.neighborBonus, 0);

  const houses = [put(world, 'house_liberti', 9)];
  recomputeStaticStatuses(world);
  assert.ok(Math.abs(mill.neighborBonus - 0.1) < 1e-9);

  houses.push(put(world, 'house_liberti', 11), put(world, 'house_liberti', 8),
    put(world, 'house_liberti', 12));
  recomputeStaticStatuses(world);
  assert.ok(Math.abs(mill.neighborBonus - 0.3) < 1e-9);

  for (const house of houses) house.residents = 0;
  recomputeStaticStatuses(world);
  assert.equal(mill.neighborBonus, 0, 'Empty houses supply no help');
});

test('the neighbour bonus speeds up production', () => {
  const progress = (withHouse: boolean) => {
    const world = emptyValley();
    const mill = put(world, 'mill', 10);
    put(world, 'house_liberti', withHouse ? 9 : 30).residents = 8;
    mill.inputBuffer = 4;
    recomputeStaticStatuses(world);
    stepSimulation(world, 0.1);
    return mill.cycleProgress;
  };
  assert.ok(Math.abs(progress(true) / progress(false) - 1.1) < 1e-9);
});

test('bakeries and potteries put their neighbours at risk of fire', () => {
  const world = emptyValley();
  const house = put(world, 'house_liberti', 10);
  const far = put(world, 'house_liberti', 20);
  const bakery = put(world, 'bakery', 12);
  recomputeStaticStatuses(world);
  assert.equal(hasFireRiskNearby(world, house), true);
  assert.equal(hasFireRiskNearby(world, far), false);
  assert.equal(hasFireRiskNearby(world, bakery), false, 'A source is not its own neighbour');
});

test('the placement preview lists only houses whose ambience would change', () => {
  const world = emptyValley();
  const covered = put(world, 'house_liberti', 10);
  const open = put(world, 'house_liberti', 15);
  put(world, 'fountain', 9);
  recomputeStaticStatuses(world);
  const affected = getHousesAffectedBy(world, 'fountain', 13, 9);
  assert.deepEqual(affected.map((h) => h.id), [open.id]);
  assert.ok(covered.ambience > 0);
  assert.deepEqual(getHousesAffectedBy(world, 'wheat_farm', 13, 9), []);
});
