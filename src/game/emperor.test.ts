import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDINGS, REQUEST_COOLDOWN_SECONDS, REQUEST_OPTIONS, REQUEST_SECONDS } from './catalog';
import { acceptRequest, advanceRequests, rejectRequest } from './emperor';
import { createBuildingRecord, createStarterWorld, getTileIndex } from './mapGen';
import { deserializeWorld, serializeWorld } from './persistence';
import { canPlaceBuilding, recomputeStaticStatuses, stepSimulation } from './simulation';
import { BuildingType, WorldState } from './types';

/** Bare grass with one road along row 10, and nothing that happens on its own. */
function emptyValley(): WorldState {
  const world = createStarterWorld(11701);
  world.buildings = [];
  world.carts = [];
  world.citizens = [];
  world.fireCooldownSeconds = 1e9;
  for (const tile of world.tiles) {
    tile.terrain = 'grass';
    tile.buildingId = null;
    tile.isRoad = tile.y === 10;
    tile.reserve = 0;
    tile.discovered = true;
  }
  return world;
}

function put(world: WorldState, type: BuildingType, x: number) {
  const size = BUILDINGS[type].size;
  const b = createBuildingRecord(world.nextBuildingId++, type, x, 10 - size, 0);
  world.buildings.push(b);
  for (let dy = 0; dy < size; dy++) {
    for (let dx = 0; dx < size; dx++) {
      world.tiles[getTileIndex(b.x + dx, b.y + dy, world.width)].buildingId = b.id;
    }
  }
  return b;
}

/** A Horreum, a Port and a quarry that is already producing stone. */
function tradingColony() {
  const world = emptyValley();
  const horreum = put(world, 'horreum', 5);
  const port = put(world, 'port', 14);
  const quarry = put(world, 'stone_quarry', 9);
  world.tiles[getTileIndex(quarry.x, quarry.y, world.width)].reserve = 100;
  world.prodPerMin.stone = 7;
  world.stock.stone = 0;
  recomputeStaticStatuses(world);
  return { world, horreum, port, quarry };
}

function offer(world: WorldState) {
  world.requestCooldown = 0;
  advanceRequests(world, 0.1);
  assert.ok(world.request, 'Rome should make an offer');
  return world.request;
}

test('a port can only be built touching water', () => {
  const world = emptyValley();
  world.stock.wood = 100;
  world.stock.stone = 100;
  assert.match(canPlaceBuilding(world, 'port', 20, 9).reason ?? '', /agua/);
  world.tiles[getTileIndex(20, 8, world.width)].terrain = 'water';
  assert.equal(canPlaceBuilding(world, 'port', 20, 9).ok, true);
});

test('Rome only asks for goods the colony produces, and only once there is a port', () => {
  const { world, port } = tradingColony();
  const offered = offer(world);
  assert.equal(offered.resource, 'stone');
  assert.equal(offered.amount, REQUEST_OPTIONS.stone!.amount);
  assert.equal(offered.status, 'offered');

  const noPort = tradingColony().world;
  noPort.buildings = noPort.buildings.filter((b) => b.type !== 'port');
  noPort.requestCooldown = 0;
  advanceRequests(noPort, 1);
  assert.equal(noPort.request, null);

  const idle = tradingColony().world;
  idle.prodPerMin.stone = 0;
  idle.requestCooldown = 0;
  advanceRequests(idle, 1);
  assert.equal(idle.request, null);
  assert.ok(port);
});

test('an offer waits for an answer and the clock starts on acceptance', () => {
  const { world } = tradingColony();
  offer(world);
  advanceRequests(world, REQUEST_SECONDS * 2);
  assert.equal(world.request?.status, 'offered');
  assert.equal(acceptRequest(world), true);
  assert.equal(world.request?.remainingSeconds, REQUEST_SECONDS);
});

test('carts take the goods from the Horreum to the port and Rome pays', () => {
  const { world, quarry } = tradingColony();
  offer(world);
  acceptRequest(world);
  quarry.roadConnected = false;
  world.buildings = world.buildings.filter((b) => b.id !== quarry.id);
  world.stock.stone = 30;
  const denarii = world.denarii;
  for (let i = 0; i < 600 && world.request; i++) stepSimulation(world, 0.2);

  assert.equal(world.request, null, 'The request should be fulfilled');
  assert.equal(world.stock.stone, 10, 'Only the requested amount leaves the Horreum');
  assert.ok(world.denarii > denarii + REQUEST_OPTIONS.stone!.reward - 20);
  assert.equal(world.favor, 40);
  assert.equal(world.requestCooldown <= REQUEST_COOLDOWN_SECONDS, true);
  assert.ok(world.requestCooldown > 0);
});

test('markets are served before the Emperor', () => {
  const { world } = tradingColony();
  const market = put(world, 'market', 18);
  put(world, 'bakery', 22);
  world.prodPerMin.stone = 0;
  world.prodPerMin.bread = 20;
  recomputeStaticStatuses(world);
  offer(world);
  acceptRequest(world);
  world.stock.bread = 6;
  market.marketStock.bread = 0;
  for (let i = 0; i < 100; i++) stepSimulation(world, 0.2);
  assert.equal(world.request?.delivered, 0);
  assert.ok((market.marketStock.bread ?? 0) > 0);
});

test('failing costs 15 favor, rejecting costs 5', () => {
  const failed = tradingColony().world;
  offer(failed);
  acceptRequest(failed);
  advanceRequests(failed, REQUEST_SECONDS + 1);
  assert.equal(failed.request, null);
  assert.equal(failed.favor, 15);

  const refused = tradingColony().world;
  offer(refused);
  assert.equal(rejectRequest(refused), true);
  assert.equal(refused.request, null);
  assert.equal(refused.favor, 25);
  assert.equal(refused.requestCooldown, REQUEST_COOLDOWN_SECONDS);
});

test('requests survive a save, hostile values are sanitized and old saves get defaults', () => {
  const { world } = tradingColony();
  offer(world);
  acceptRequest(world);
  world.request!.delivered = 4;
  world.favor = 55;
  const saved = JSON.stringify(serializeWorld(world));
  const loaded = deserializeWorld(saved);
  assert.deepEqual(loaded.request, world.request);
  assert.equal(loaded.favor, 55);

  const hostile = JSON.parse(saved);
  hostile.world.favor = 1e9;
  hostile.world.request.reward = 1e9;
  hostile.world.request.delivered = 1e9;
  const clean = deserializeWorld(JSON.stringify(hostile));
  assert.equal(clean.favor, 100);
  assert.equal(clean.request?.reward, REQUEST_OPTIONS.stone!.reward);
  assert.equal(clean.request?.delivered, REQUEST_OPTIONS.stone!.amount - 1);

  hostile.world.request.resource = 'toString';
  assert.equal(deserializeWorld(JSON.stringify(hostile)).request, null);

  const old = JSON.parse(saved);
  delete old.world.favor;
  delete old.world.request;
  delete old.world.requestCooldown;
  const migrated = deserializeWorld(JSON.stringify(old));
  assert.equal(migrated.favor, 30);
  assert.equal(migrated.request, null);
});

test('high favor raises taxes and disgrace lowers them', () => {
  const taxes = (favor: number) => {
    const world = emptyValley();
    put(world, 'house_liberti', 10).residents = 8;
    world.favor = favor;
    recomputeStaticStatuses(world);
    return world.taxPerMin;
  };
  const base = taxes(30);
  assert.ok(Math.abs(taxes(74) - base) < 1e-9);
  assert.ok(Math.abs(taxes(75) - base * 1.1) < 1e-9);
  assert.ok(Math.abs(taxes(10) - base) < 1e-9);
  assert.ok(Math.abs(taxes(9) - base * 0.9) < 1e-9);
});

test('the triumphal arch needs 50 favor and embellishes its neighbourhood', () => {
  const world = emptyValley();
  world.stock.wood = 100;
  world.stock.stone = 100;
  world.favor = 49;
  assert.match(canPlaceBuilding(world, 'triumphal_arch', 14, 9).reason ?? '', /50 de favor/);
  world.favor = 50;
  assert.equal(canPlaceBuilding(world, 'triumphal_arch', 14, 9).ok, true);

  const house = put(world, 'house_liberti', 10);
  put(world, 'triumphal_arch', 14);
  recomputeStaticStatuses(world);
  assert.equal(house.ambience, 3);
});

test('the Senate laurel needs 50 favor', () => {
  const world = emptyValley();
  put(world, 'forum', 5);
  // Enough prosperous households to meet every other goal.
  for (let x = 10; x < 22; x++) {
    const house = put(world, 'house_liberti', x);
    house.type = 'house_cives';
    house.residents = 16;
  }
  world.favor = 49;
  recomputeStaticStatuses(world);
  assert.ok(world.totalPopulation >= 150 && world.netDenariiPerMin > 0);
  assert.equal(world.victoryAchieved, false);
  world.favor = 50;
  recomputeStaticStatuses(world);
  assert.equal(world.victoryAchieved, true);
});
