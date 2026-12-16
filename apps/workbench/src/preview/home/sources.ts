import { MODULE_SOURCES } from '@/lib/home/blocks';

import { SOURCES, type SourceEntry } from '../../../content/sources.manifest';

/** The inventory's rows a block reads that are checked-in stand-ins rather than live. */
export function sampleSourcesOf(module: string): readonly SourceEntry[] {
  const ids = MODULE_SOURCES[module] ?? [];
  return SOURCES.filter((entry) => ids.includes(entry.id as never) && entry.status === 'sample');
}

/** The blocks that read one source, in the order the app declares them. */
export function modulesReading(sourceId: string): readonly string[] {
  return Object.entries(MODULE_SOURCES)
    .filter(([, ids]) => (ids as readonly string[]).includes(sourceId))
    .map(([module]) => module);
}
