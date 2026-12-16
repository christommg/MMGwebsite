import * as migration_20261216_200923_initial from './20261216_200923_initial';

export const migrations = [
  {
    up: migration_20261216_200923_initial.up,
    down: migration_20261216_200923_initial.down,
    name: '20261216_200923_initial'
  },
];
