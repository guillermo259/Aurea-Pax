import { PendingGameNotification, WorldState } from './types';

export function queueNotification(
  world: WorldState,
  notif: PendingGameNotification,
  cooldownSec = 20,
): boolean {
  const lastAt = world._notificationCooldowns[notif.dedupeKey];
  if (lastAt !== undefined && world.elapsedSeconds < lastAt + cooldownSec) {
    return false;
  }
  world._notificationCooldowns[notif.dedupeKey] = world.elapsedSeconds;
  world.pendingNotifications.push(notif);
  if (world.pendingNotifications.length > 12) {
    world.pendingNotifications.shift();
  }
  return true;
}
