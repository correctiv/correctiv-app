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
}

/** The keys `persist` writes. */
export const PERSISTED_KEYS = ['dossiers'] satisfies Array<keyof FollowingState>;

const initialState: FollowingState = { dossiers: [] };

/** Pure selector — see the note in stores/interests.ts for why not part of the slice. */
export function isFollowing(state: FollowingState, id: string): boolean {
  return state.dossiers.includes(id);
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

    /** Applied by persist() at startup — see stores/persist.ts. */
    hydrate(state, action: PayloadAction<Partial<FollowingState>>) {
      Object.assign(state, action.payload);
    },
  },
});

export const followingReducer = slice.reducer;
export const followingActions = slice.actions;
export const { toggle: toggleFollowing } = slice.actions;
