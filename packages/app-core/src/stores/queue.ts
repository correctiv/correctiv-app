import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { AudioTrack } from '../types/models';

/**
 * The listening queue: episodes the listener lined up to hear after the current one.
 *
 * Like a follow, a queue is this phone's memory and not an account's, so it lives in a persisted
 * slice. A track is identified by its `episodeId`: the live stream has none and is never queued,
 * and an episode is in the queue at most once.
 */
export interface QueueState {
  /** The tracks to play, the next one first. */
  items: AudioTrack[];
}

/** The keys `persist` writes. */
export const PERSISTED_KEYS = ['items'] satisfies Array<keyof QueueState>;

const initialState: QueueState = { items: [] };

/** Pure selector — see the note in stores/interests.ts for why not part of the slice. */
export function isQueued(state: QueueState, episodeId: string): boolean {
  return state.items.some((track) => track.episodeId === episodeId);
}

/** What plays after the current track, or `null` when the queue is empty. */
export function nextQueued(state: QueueState): AudioTrack | null {
  return state.items[0] ?? null;
}

function indexOf(state: QueueState, episodeId: string): number {
  return state.items.findIndex((track) => track.episodeId === episodeId);
}

/** Swaps the track at `from` with the one at `to`, when both exist. */
function swap(items: AudioTrack[], from: number, to: number): void {
  if (from < 0 || to < 0 || from >= items.length || to >= items.length) return;
  [items[from], items[to]] = [items[to], items[from]];
}

const slice = createSlice({
  name: 'queue',
  initialState,
  reducers: {
    /** Appends an episode. Live radio, a track without an id and a duplicate are ignored. */
    added(state, action: PayloadAction<AudioTrack>) {
      const track = action.payload;
      if (track.kind === 'radio' || !track.episodeId) return;
      if (indexOf(state, track.episodeId) !== -1) return;
      state.items.push(track);
    },
    removed(state, action: PayloadAction<string>) {
      state.items = state.items.filter((track) => track.episodeId !== action.payload);
    },
    /** Moves a track one place towards the front; the first one stays. */
    movedUp(state, action: PayloadAction<string>) {
      const at = indexOf(state, action.payload);
      swap(state.items, at, at - 1);
    },
    /** Moves a track one place towards the back; the last one stays. */
    movedDown(state, action: PayloadAction<string>) {
      const at = indexOf(state, action.payload);
      swap(state.items, at, at + 1);
    },
    /** Takes the first track off, because it is now playing. */
    shifted(state) {
      state.items.shift();
    },
    cleared(state) {
      state.items = [];
    },

    /** Applied by persist() at startup — see stores/persist.ts. */
    hydrate(state, action: PayloadAction<Partial<QueueState>>) {
      const items = action.payload.items;
      if (!Array.isArray(items)) return;
      // Re-run the rules over what was stored, so an older or damaged payload cannot break them.
      const seen = new Set<string>();
      state.items = items.filter((track) => {
        if (!track || track.kind === 'radio' || !track.episodeId || !track.url) return false;
        if (seen.has(track.episodeId)) return false;
        seen.add(track.episodeId);
        return true;
      });
    },
  },
});

export const queueReducer = slice.reducer;
export const queueActions = slice.actions;
export const { added, removed, movedUp, movedDown, shifted, cleared } = slice.actions;
