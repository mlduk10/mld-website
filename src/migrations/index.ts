import * as migration_20261206_012457_initial from './20261206_012457_initial';
import * as migration_20261213_002340_autosave_drafts from './20261213_002340_autosave_drafts';
import * as migration_20261213_025016_media_storage_fields from './20261213_025016_media_storage_fields';

export const migrations = [
  {
    up: migration_20261206_012457_initial.up,
    down: migration_20261206_012457_initial.down,
    name: '20261206_012457_initial',
  },
  {
    up: migration_20261213_002340_autosave_drafts.up,
    down: migration_20261213_002340_autosave_drafts.down,
    name: '20261213_002340_autosave_drafts',
  },
  {
    up: migration_20261213_025016_media_storage_fields.up,
    down: migration_20261213_025016_media_storage_fields.down,
    name: '20261213_025016_media_storage_fields'
  },
];
