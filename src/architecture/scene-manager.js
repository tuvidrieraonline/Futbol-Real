const NEXT = Object.freeze({
  menu: ['world'],
  world: ['menu', 'training', 'match'],
  training: ['world', 'menu'],
  match: ['world', 'menu']
});
/** Scene mode and phone overlay are orthogonal. Pausing follows the overlay. */
export function createSceneManager({ initial = 'menu', events } = {}) {
  if (!Object.hasOwn(NEXT, initial)) throw new RangeError(`Unknown scene ${initial}`);
  if (events != null && typeof events.emit !== 'function') throw new TypeError('Invalid event bus');
  let current = initial;
  let overlay = null;
  function transition(next) {
    if (!Object.hasOwn(NEXT, next)) throw new RangeError(`Unknown scene ${next}`);
    if (next === current) return false;
    if (!NEXT[current].includes(next)) throw new Error(`Cannot transition ${current} -> ${next}`);
    const from = current;
    current = next;
    overlay = null;
    events?.emit('scene:changed', { from, to: next });
    return true;
  }
  function setOverlay(next) {
    if (next !== null && next !== 'phone') throw new RangeError(`Unknown overlay ${next}`);
    if (current === 'menu' && next !== null) throw new Error('Menu cannot open a game overlay');
    if (overlay === next) return false;
    const from = overlay;
    overlay = next;
    events?.emit('scene:overlay', { scene: current, from, to: next });
    return true;
  }
  return Object.freeze({ get current() { return current; }, get overlay() { return overlay; },
    get paused() { return current === 'menu' || overlay !== null; }, transition, setOverlay });
}
