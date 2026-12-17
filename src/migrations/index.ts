import * as migration_20261216_200923_initial from './20261216_200923_initial';
import * as migration_20261217_194133_s3_media_fields from './20261217_194133_s3_media_fields';

export const migrations = [
  {
    up: migration_20261216_200923_initial.up,
    down: migration_20261216_200923_initial.down,
    name: '20261216_200923_initial',
  },
  {
    up: migration_20261217_194133_s3_media_fields.up,
    down: migration_20261217_194133_s3_media_fields.down,
    name: '20261217_194133_s3_media_fields'
  },
];
