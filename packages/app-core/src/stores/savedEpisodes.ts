import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/**
 * A podcast episode the reader kept, opened again on the episode page.
 *
 * A slice of its own and not a `kind` on `savedArticles`: an article is keyed by its address
 * and opened by the reader, an episode is keyed by show and episode id and opened by
 * `/folge`. Keeping them apart means a payload an older app wrote needs no migration, and
 * the article list never meets a row it cannot open.
 */
export interface SavedEpisode {
  seriesId: string;
  episodeId: string;
  title: string;
  /** The show's name, as the page showed it. */
  seriesTitle: string;
  savedAt: string;
}

export interface SavedEpisodesState {
  items: SavedEpisode[];
}

export const PERSISTED_KEYS = ['items'] satisfies Array<keyof SavedEpisodesState>;

const initialState: SavedEpisodesState = { items: [] };

const same = (a: SavedEpisode, seriesId: string, episodeId: string) =>
  a.seriesId === seriesId && a.episodeId === episodeId;

/** Pure selector — see the note in stores/interests.ts for why not part of the slice. */
export function isEpisodeSaved(
  state: SavedEpisodesState,
  seriesId: string,
  episodeId: string,
): boolean {
  return state.items.some((a) => same(a, seriesId, episodeId));
}

const slice = createSlice({
  name: 'savedEpisodes',
  initialState,
  reducers: {
    /** Filtering, so toggle and `remove` agree even on a duplicate from an older payload. */
    toggle(state, action: PayloadAction<SavedEpisode>) {
      const { seriesId, episodeId } = action.payload;
      const saved = state.items.some((a) => same(a, seriesId, episodeId));
      state.items = saved
        ? state.items.filter((a) => !same(a, seriesId, episodeId))
        : [action.payload, ...state.items];
    },

    remove(state, action: PayloadAction<{ seriesId: string; episodeId: string }>) {
      const { seriesId, episodeId } = action.payload;
      state.items = state.items.filter((a) => !same(a, seriesId, episodeId));
    },

    /** Applied by persist() at startup — see stores/persist.ts. */
    hydrate(state, action: PayloadAction<Partial<SavedEpisodesState>>) {
      Object.assign(state, action.payload);
    },
  },
});

export const savedEpisodesReducer = slice.reducer;
export const savedEpisodesActions = slice.actions;
