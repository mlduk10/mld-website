import * as migration_20261206_012457_initial from './20261206_012457_initial';
import * as migration_20261213_002340_autosave_drafts from './20261213_002340_autosave_drafts';

export const migrations = [
  {
    up: migration_20261206_012457_initial.up,
    down: migration_20261206_012457_initial.down,
    name: '20261206_012457_initial',
  },
  {
    up: migration_20261213_002340_autosave_drafts.up,
    down: migration_20261213_002340_autosave_drafts.down,
    name: '20261213_002340_autosave_drafts'
  },
];
