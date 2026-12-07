import { STEP, PITCH } from '../physics.js';

const DEFAULTS = Object.freeze({
  simulation: Object.freeze({ step: STEP, maxFrameDelta: .05 }),
  graphics: Object.freeze({ maxPixelRatio: 1.6, defaultCamera: 0 }),
  save: Object.freeze({ version: 3, prefix: 'futbol-real-v03', slots: 3 }),
  world: Object.freeze({ pitch: PITCH })
});
export { DEFAULTS as DEFAULT_CONFIG };

/** Merge only supported keys. Returned sections are immutable; a save never stores config twice. */
export function createConfig(overrides = {}) {
  if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides))
    throw new TypeError('Config overrides must be an object');
  for (const section of Object.keys(overrides))
    if (!Object.hasOwn(DEFAULTS, section)) throw new RangeError(`Unknown config section ${section}`);
  const config = {};
  for (const [section, defaults] of Object.entries(DEFAULTS)) {
    const override = overrides[section] ?? {};
    if (typeof override !== 'object' || Array.isArray(override)) throw new TypeError(`Invalid ${section} config`);
    for (const key of Object.keys(override))
      if (!Object.hasOwn(defaults, key)) throw new RangeError(`Unknown config key ${section}.${key}`);
    config[section] = Object.freeze({ ...defaults, ...override });
  }
  if (!Number.isFinite(config.simulation.step) || config.simulation.step <= 0 || config.simulation.step > .05)
    throw new RangeError('Invalid simulation.step');
  if (!Number.isFinite(config.simulation.maxFrameDelta) || config.simulation.maxFrameDelta < config.simulation.step || config.simulation.maxFrameDelta > 1)
    throw new RangeError('Invalid simulation.maxFrameDelta');
  if (!Number.isFinite(config.graphics.maxPixelRatio) || config.graphics.maxPixelRatio < .5 || config.graphics.maxPixelRatio > 4)
    throw new RangeError('Invalid graphics.maxPixelRatio');
  if (!Number.isInteger(config.graphics.defaultCamera) || config.graphics.defaultCamera < 0 || config.graphics.defaultCamera > 2)
    throw new RangeError('Invalid graphics.defaultCamera');
  if (config.save.version !== 3 || config.save.prefix !== 'futbol-real-v03' || config.save.slots !== 3)
    throw new RangeError('Save config must match the versioned storage format');
  if (config.world.pitch !== PITCH) throw new RangeError('Pitch dimensions are owned by physics.js');
  return Object.freeze(config);
}
