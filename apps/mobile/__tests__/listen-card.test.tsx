import { ListenCard } from '@/components/media/ListenCard';

import { findPressable, render, renderedText } from './support/rendering';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

let mockStatus: 'off' | 'playing' | 'paused' = 'off';
jest.mock('@/lib/audio/player', () => ({ togglePlay: jest.fn() }));
jest.mock('@/lib/audio/useAudio', () => ({ useEpisodeStatus: () => mockStatus }));

const card = () => render(<ListenCard episodeId="e1" title="Folge 1" onPlay={jest.fn()} />);

describe('a listening card', () => {
  afterEach(() => {
    mockStatus = 'off';
  });

  it('names the play pill with a word beside the glyph', () => {
    const tree = card();
    expect(renderedText(tree)).toContain('Abspielen');
    expect(findPressable(tree, 'Folge 1 abspielen')).toBeTruthy();
  });

  it('switches the word and the accessible name while the episode plays', () => {
    const idle = renderedText(card());
    mockStatus = 'playing';
    const tree = card();
    expect(renderedText(tree)).not.toBe(idle);
    expect(renderedText(tree)).toContain('Pausieren');
    expect(findPressable(tree, 'Folge 1 pausieren')).toBeTruthy();
  });
});
