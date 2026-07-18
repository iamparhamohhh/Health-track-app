export const HEALTH_DATA_UPDATED = 'health:data-updated';

export function notifyHealthDataUpdated() {
  window.dispatchEvent(new Event(HEALTH_DATA_UPDATED));
}
