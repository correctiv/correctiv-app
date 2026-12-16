import { videoSamples } from '@correctiv/app-core/data/samples/videos';

import { clipEmbedUri, ClipPage } from '@/components/media/ClipPage';
import { findPressable, press, renderedText, render } from './support/rendering';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

const mockFrames: { uri: string; muted?: boolean; passive?: boolean }[] = [];
jest.mock('@/components/media/VideoFrame', () => ({
  VideoFrame: (props: { uri: string; muted?: boolean; passive?: boolean }) => {
    mockFrames.push(props);
    return null;
  },
}));

const CLIP = videoSamples.of('youtube-short');

const page = (extra: Partial<React.ComponentProps<typeof ClipPage>> = {}) => (
  <ClipPage
    video={CLIP}
    height={600}
    playing={false}
    muted
    onToggleMute={jest.fn()}
    onFullscreen={jest.fn()}
    onShare={jest.fn()}
    {...extra}
  />
);

describe('a clip page', () => {
  beforeEach(() => {
    mockFrames.length = 0;
  });

  it('shows the title and the date as digits', () => {
    const text = renderedText(render(page()));
    expect(text).toContain(CLIP.title);
    expect(text).toContain('15.10.2026');
  });

  it('mounts no player until it is playing, and then a passive one', () => {
    render(page());
    expect(mockFrames).toEqual([]);
    render(page({ playing: true }));
    expect(mockFrames).toHaveLength(1);
    expect(mockFrames[0]).toMatchObject({ muted: true, passive: true });
    expect(mockFrames[0]?.uri).toBe(clipEmbedUri(CLIP.id, true));
  });

  it('starts muted, without controls, and looping', () => {
    const uri = new URL(clipEmbedUri('abc', true));
    expect(uri.searchParams.get('autoplay')).toBe('1');
    expect(uri.searchParams.get('mute')).toBe('1');
    expect(uri.searchParams.get('controls')).toBe('0');
    expect(uri.searchParams.get('loop')).toBe('1');
  });

  it('reports the sound as a switch and toggles it', () => {
    const onToggleMute = jest.fn();
    const tree = render(page({ muted: false, onToggleMute }));
    const sound = findPressable(tree, 'Ton');
    expect(sound.props.accessibilityRole).toBe('switch');
    expect(sound.props.accessibilityState).toEqual({ checked: true });
    press(tree, 'Ton');
    expect(onToggleMute).toHaveBeenCalledTimes(1);
  });

  it('opens and shares through its two buttons', () => {
    const onFullscreen = jest.fn();
    const onShare = jest.fn();
    const tree = render(page({ onFullscreen, onShare }));
    press(tree, 'Vollbild');
    press(tree, 'Teilen');
    expect(onFullscreen).toHaveBeenCalledTimes(1);
    expect(onShare).toHaveBeenCalledTimes(1);
  });

  it('keeps the actions on the right edge however wide the page is', () => {
    // The title has a maximum width. Set on the view that flexes, a wide window left
    // the actions standing next to the text, mid-picture; the flexing view has to be
    // unbounded and the limit has to sit inside it.
    const tree = render(page());
    const room = tree.root.find((node) => node.props.testID === 'clip-text-room');
    expect(room.props.className.split(' ')).toContain('flex-1');
    expect(room.props.style?.maxWidth).toBeUndefined();
    const inner = room.findAll((node) => node.props.style?.maxWidth !== undefined);
    expect(inner.length).toBeGreaterThan(0);
  });

  it('offers the article only when there is one, beside the three actions', () => {
    const onArticle = jest.fn();
    expect(renderedText(render(page()))).not.toContain('Beitrag lesen');
    const tree = render(page({ onArticle }));
    press(tree, 'Beitrag lesen');
    expect(onArticle).toHaveBeenCalledTimes(1);
    for (const label of ['Vollbild', 'Ton', 'Teilen']) {
      expect(findPressable(tree, label)).toBeTruthy();
    }
  });

  it('offers a play mark in place of autoplay when asked', () => {
    const onPlay = jest.fn();
    const tree = render(page({ showPlay: true, onPlay }));
    press(tree, `Clip abspielen: ${CLIP.title}`);
    expect(onPlay).toHaveBeenCalledTimes(1);
  });
});
