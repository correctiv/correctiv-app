/**
 * One contract for both platform variants of `VideoFrame`. Both import it instead
 * of declaring their own props — otherwise the native and web branches can drift
 * apart silently (the same reason as in components/reader/types.ts).
 */
export type VideoFrameProps = {
  /** Embed URL, e.g. https://www.youtube-nocookie.com/embed/<id>. */
  uri: string;
  className?: string;
  /**
   * Switches the sound of a player that is already running, without reloading it. The
   * URL says how it STARTS (`mute=1`); this is what a later change does, and it needs
   * `enablejsapi=1` in the URL to be heard. Left out, the frame never sends a command.
   */
  muted?: boolean;
  /**
   * Stays out of the way of touches, so that a drag over the video reaches the scroller
   * behind it. A frame the reader is meant to operate leaves this off.
   */
  passive?: boolean;
};

/** The player's own command channel: what `muted` says, as the message it understands. */
export function muteCommand(muted: boolean): string {
  return JSON.stringify({ event: 'command', func: muted ? 'mute' : 'unMute', args: [] });
}
