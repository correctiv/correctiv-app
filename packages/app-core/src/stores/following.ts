import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/**
 * What the reader follows: the ids of the dossiers they want to hear about.
 *
 * A follow is this phone's memory and not an account's, like what was read, so it lives in a
 * slice that is persisted and not in anything the newsroom keeps.
 */
export interface FollowingState {
  /** Dossier ids, the one followed last first. */
  dossiers: string[];
  /**
   * Podcast show ids, the one followed last first. Local only: a later push adapter reads
   * this list, nothing here sends anything (ADR 0082 is still proposed). Payloads written
   * before this key existed have no `shows`; `persist` then leaves the initial `[]`.
   */
  shows: string[];
}

/** The keys `persist` writes. */
export const PERSISTED_KEYS = ['dossiers', 'shows'] satisfies Array<keyof FollowingState>;

const initialState: FollowingState = { dossiers: [], shows: [] };

/** Pure selector — see the note in stores/interests.ts for why not part of the slice. */
export function isFollowing(state: FollowingState, id: string): boolean {
  return state.dossiers.includes(id);
}

/** Whether the podcast show with this id is followed. */
export function isFollowingShow(state: FollowingState, id: string): boolean {
  return state.shows.includes(id);
}

/**
 * The shows in their own order, with the followed ones moved to the front. The
 * library's order is kept inside both halves rather than the order of following,
 * so following a show lifts it without reshuffling the ones above it.
 */
export function followedShowsFirst<T extends { readonly id: string }>(
  followedIds: readonly string[],
  shows: readonly T[],
): T[] {
  const followed = shows.filter((show) => followedIds.includes(show.id));
  return [...followed, ...shows.filter((show) => !followedIds.includes(show.id))];
}

const slice = createSlice({
  name: 'following',
  initialState,
  reducers: {
    /**
     * Follows an unfollowed dossier and drops a followed one. Filtering rather than
     * splicing, so a duplicate in an older persisted payload goes with the first tap.
     */
    toggle(state, action: PayloadAction<string>) {
      const id = action.payload;
      if (!id) return;
      state.dossiers = state.dossiers.includes(id)
        ? state.dossiers.filter((d) => d !== id)
        : [id, ...state.dossiers];
    },

    /** Follows an unfollowed show and drops a followed one; same rules as `toggle`. */
    toggleShow(state, action: PayloadAction<string>) {
      const id = action.payload;
      if (!id) return;
      state.shows = state.shows.includes(id)
        ? state.shows.filter((d) => d !== id)
        : [id, ...state.shows];
    },

    /** Applied by persist() at startup — see stores/persist.ts. */
    hydrate(state, action: PayloadAction<Partial<FollowingState>>) {
      Object.assign(state, action.payload);
    },
  },
});

export const followingReducer = slice.reducer;
export const followingActions = slice.actions;
export const { toggle: toggleFollowing, toggleShow: toggleFollowingShow } = slice.actions;
