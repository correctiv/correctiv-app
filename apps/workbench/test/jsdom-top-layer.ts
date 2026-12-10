/**
 * Answers floating-ui's two top-layer questions without asking nwsapi.
 *
 * `@floating-ui/dom` calls `element.matches(':popover-open')` and `element.matches(':modal')`
 * for every element it walks while placing a popper. jsdom's selector engine (nwsapi) resolves
 * `:modal` and `:fullscreen` through `matchesNative`, which calls `matches` again, so one such
 * question recurses until the stack of resolvers is tens of thousands of calls deep. Measured with
 * a CPU profile of `share-notice-escape.test.tsx`: 33 s of a 36 s run inside those resolvers, in one
 * unbroken stretch of synchronous work. A worker that busy cannot answer vitest's RPC in time, and
 * the run ends with `Timeout calling "onTaskUpdate"` although every test passed.
 *
 * jsdom has no top layer, so the honest answer to both is false, which is also what nwsapi
 * ends up returning after all that work.
 */
if (typeof Element !== 'undefined') {
  const matches = Element.prototype.matches;
  Element.prototype.matches = function (this: Element, selector: string): boolean {
    if (selector === ':popover-open' || selector === ':modal') return false;
    return matches.call(this, selector);
  } as typeof matches;
}
