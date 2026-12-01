import * as migration_20261201_095109_initial from './20261201_095109_initial';
import * as migration_20261201_120000_seed_content from './20261201_120000_seed_content';

export const migrations = [
  {
    up: migration_20261201_095109_initial.up,
    down: migration_20261201_095109_initial.down,
    name: '20261201_095109_initial'
  },
  {
    up: migration_20261201_120000_seed_content.up,
    down: migration_20261201_120000_seed_content.down,
    name: '20261201_120000_seed_content'
  },
];
