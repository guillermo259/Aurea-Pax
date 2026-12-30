import {
  BUILDINGS,
  FAVOR_DISGRACE,
  FAVOR_FAIL_PENALTY,
  FAVOR_HONOUR,
  FAVOR_MAX,
  FAVOR_REJECT_PENALTY,
  FAVOR_REWARD,
  FAVOR_TAX_CHANGE,
  REQUEST_COOLDOWN_SECONDS,
  REQUEST_OPTIONS,
  REQUEST_SECONDS,
  RESOURCE_META,
} from './catalog';
import { queueNotification } from './notifications';
import { ResourceId, WorldState } from './types';

/** The port that receives shipments. */
export function getPort(world: WorldState) {
  return world.buildings.find((b) => b.type === 'port' && b.roadConnected) ?? null;
}

/** Goods Rome may ask for: those a connected workshop is producing. */
export function getRequestableResources(world: WorldState): ResourceId[] {
  return (Object.keys(REQUEST_OPTIONS) as ResourceId[]).filter(
    (resource) =>
      world.prodPerMin[resource] > 0.5 &&
      world.buildings.some(
        (b) =>
          BUILDINGS[b.type].produces === resource &&
          b.roadConnected &&
          !b.alerts.includes('depleted'),
      ),
  );
}

export function getFavorTaxMultiplier(favor: number): number {
  if (favor >= FAVOR_HONOUR) return 1 + FAVOR_TAX_CHANGE;
  if (favor < FAVOR_DISGRACE) return 1 - FAVOR_TAX_CHANGE;
  return 1;
}

function changeFavor(world: WorldState, delta: number): void {
  world.favor = Math.min(FAVOR_MAX, Math.max(0, world.favor + delta));
}

function closeRequest(world: WorldState): void {
  world.request = null;
  world.requestCooldown = REQUEST_COOLDOWN_SECONDS;
}

function announce(world: WorldState, title: string, message: string, key: string, failed = false): void {
  queueNotification(world, {
    kind: 'emperor',
    severity: failed ? 'critical' : 'warning',
    title,
    message,
    dedupeKey: key,
    durationMs: 7000,
  });
}

/** Makes new offers and runs the clock of an accepted one. An unanswered offer waits. */
export function advanceRequests(world: WorldState, simDt: number): void {
  const request = world.request;
  if (request) {
    if (request.status !== 'active') return;
    request.remainingSeconds = Math.max(0, request.remainingSeconds - simDt);
    if (request.remainingSeconds > 0) return;
    changeFavor(world, -FAVOR_FAIL_PENALTY);
    announce(
      world,
      'Encargo incumplido',
      `Roma no recibió a tiempo su ${RESOURCE_META[request.resource].label}. Pierdes ${FAVOR_FAIL_PENALTY} de favor.`,
      `emperor:failed:${request.id}`,
      true,
    );
    closeRequest(world);
    return;
  }

  if (!getPort(world)) return;
  world.requestCooldown = Math.max(0, world.requestCooldown - simDt);
  if (world.requestCooldown > 0) return;
  const options = getRequestableResources(world);
  if (options.length === 0) return;

  world.requestRngState = (Math.imul(world.requestRngState, 1664525) + 1013904223) >>> 0;
  const resource = options[Math.floor((world.requestRngState / 4294967296) * options.length)];
  const { amount, reward } = REQUEST_OPTIONS[resource]!;
  world.request = {
    id: world.nextRequestId++,
    resource,
    amount,
    delivered: 0,
    reward,
    remainingSeconds: REQUEST_SECONDS,
    status: 'offered',
  };
  announce(
    world,
    'Encargo del Emperador',
    `Roma pide ${amount} de ${RESOURCE_META[resource].label} y paga ${reward} denarios.`,
    `emperor:offer:${world.request.id}`,
  );
}

export function acceptRequest(world: WorldState): boolean {
  if (world.request?.status !== 'offered') return false;
  world.request.status = 'active';
  world.request.remainingSeconds = REQUEST_SECONDS;
  return true;
}

export function rejectRequest(world: WorldState): boolean {
  if (world.request?.status !== 'offered') return false;
  changeFavor(world, -FAVOR_REJECT_PENALTY);
  closeRequest(world);
  return true;
}

/** A cart unloads at the port. Goods nobody is waiting for go back to the Horreum. */
export function deliverToPort(world: WorldState, resource: ResourceId, amount: number): void {
  const request = world.request;
  const accepted =
    request?.status === 'active' && request.resource === resource
      ? Math.min(amount, request.amount - request.delivered)
      : 0;
  world.stock[resource] += amount - accepted;
  world._consumedInWindow[resource] += accepted;
  if (!request || accepted === 0) return;

  request.delivered += accepted;
  if (request.delivered < request.amount) return;
  world.denarii += request.reward;
  changeFavor(world, FAVOR_REWARD);
  announce(
    world,
    'Encargo cumplido',
    `El Emperador paga ${request.reward} denarios y ganas ${FAVOR_REWARD} de favor.`,
    `emperor:done:${request.id}`,
  );
  closeRequest(world);
}
