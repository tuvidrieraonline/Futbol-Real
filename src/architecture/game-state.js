const REQUIRED = ['state', 'ball', 'career', 'match', 'training'];
const OPTIONAL = ['keeper', 'homeKeeper', 'yaw', 'cameraMode', 'lastTouch'];
const FIELDS = [...REQUIRED, ...OPTIONAL];
const plainObject = value => value != null && typeof value === 'object' && !Array.isArray(value);

/**
 * One mutable root owns the runtime references. The simulation reads/writes the
 * same nested objects; rendering only consumes them. replace() swaps references
 * during a validated load while keeping the root identity stable.
 */
export function createGameState(initial, events) {
  if (!plainObject(initial)) throw new TypeError('Game state must be an object');
  for (const key of REQUIRED)
    if (!plainObject(initial[key])) throw new TypeError(`Missing state.${key}`);
  for (const key of Object.keys(initial))
    if (!FIELDS.includes(key)) throw new RangeError(`Unknown state field ${key}`);
  if (events != null && typeof events.emit !== 'function') throw new TypeError('Invalid event bus');
  const current = { ...initial };
  let revision = 0;
  function replace(next) {
    if (!plainObject(next)) throw new TypeError('Replacement must be an object');
    for (const key of REQUIRED)
      if (!plainObject(next[key])) throw new TypeError(`Missing state.${key}`);
    for (const key of Object.keys(next))
      if (!FIELDS.includes(key)) throw new RangeError(`Unknown state field ${key}`);
    // No partial load: remove optional fields omitted by the new snapshot.
    for (const key of Object.keys(current)) if (!Object.hasOwn(next, key)) delete current[key];
    Object.assign(current, next);
    revision++;
    events?.emit('state:replaced', { revision, current });
    return current;
  }
  function update(mutator) {
    if (typeof mutator !== 'function') throw new TypeError('Mutator must be a function');
    const draft = JSON.parse(JSON.stringify(current));
    const result = mutator(draft);
    for (const key of REQUIRED)
      if (!plainObject(draft[key])) throw new TypeError(`Mutation removed state.${key}`);
    for (const key of Object.keys(draft))
      if (!FIELDS.includes(key)) throw new RangeError(`Unknown state field ${key}`);
    Object.assign(current, draft);
    revision++;
    events?.emit('state:updated', { revision, current });
    return result;
  }
  /** Safe serializable copy for persistence/diagnostics; no linked live references. */
  function snapshot() { return JSON.parse(JSON.stringify(current)); }
  return Object.freeze({ current, replace, update, snapshot, get revision() { return revision; } });
}
