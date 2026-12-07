/** A synchronous, browser-independent channel for domain and UI events. */
export function createEventBus({ onError } = {}) {
  if (onError != null && typeof onError !== 'function') throw new TypeError('onError must be a function');
  const listeners = new Map();
  const assertType = type => {
    if (typeof type !== 'string' || !type.trim()) throw new TypeError('Event type must be a nonempty string');
  };
  function on(type, handler) {
    assertType(type);
    if (typeof handler !== 'function') throw new TypeError('Event handler must be a function');
    if (!listeners.has(type)) listeners.set(type, new Set());
    listeners.get(type).add(handler);
    return () => off(type, handler);
  }
  function off(type, handler) {
    assertType(type);
    const set = listeners.get(type);
    const removed = set?.delete(handler) ?? false;
    if (set?.size === 0) listeners.delete(type);
    return removed;
  }
  function once(type, handler) {
    if (typeof handler !== 'function') throw new TypeError('Event handler must be a function');
    const unsubscribe = on(type, payload => { unsubscribe(); handler(payload); });
    return unsubscribe;
  }
  function emit(type, payload) {
    assertType(type);
    const failures = [];
    let delivered = 0;
    for (const handler of [...(listeners.get(type) ?? [])]) {
      if (!listeners.get(type)?.has(handler)) continue;
      try { handler(payload); delivered++; }
      catch (error) {
        failures.push(error);
        if (onError) onError(error, { type, payload });
      }
    }
    if (failures.length && !onError) throw new AggregateError(failures, `Event ${type} failed`);
    return delivered;
  }
  return Object.freeze({ on, off, once, emit });
}
