import { ListenCard } from '@/components/media/ListenCard';

import { addToQueue, removeFromQueue } from '@/lib/audio/player';

import { findPressable, press, render, renderedText } from './support/rendering';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

let mockStatus: 'off' | 'playing' | 'paused' = 'off';
let mockQueued = false;
jest.mock('@/lib/audio/player', () => ({
  togglePlay: jest.fn(),
  addToQueue: jest.fn(),
  removeFromQueue: jest.fn(),
}));
jest.mock('@/lib/audio/useAudio', () => ({
  useEpisodeStatus: () => mockStatus,
  useIsQueued: () => mockQueued,
}));

const QUEUE_TRACK = { title: 'Folge 1', url: 'https://example.org/e1.mp3', episodeId: 'e1' };
const card = (queueTrack: typeof QUEUE_TRACK | null = QUEUE_TRACK) =>
  render(
    <ListenCard
      episodeId="e1"
      title="Folge 1"
      onPlay={jest.fn()}
      queueTrack={queueTrack ?? undefined}
    />,
  );

describe('a listening card', () => {
  afterEach(() => {
    mockStatus = 'off';
    mockQueued = false;
    jest.clearAllMocks();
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

  it('adds the episode to the queue with a button named after its title', () => {
    const tree = card();
    const label = 'Folge 1 zur Warteschlange hinzufügen';
    expect(findPressable(tree, label).props.accessibilityState).toMatchObject({ selected: false });
    press(tree, label);
    expect(addToQueue).toHaveBeenCalledWith(QUEUE_TRACK);
  });

  it('shows the queued state and takes the episode out again', () => {
    mockQueued = true;
    const tree = card();
    const label = 'Folge 1 aus der Warteschlange entfernen';
    expect(findPressable(tree, label).props.accessibilityState).toMatchObject({ selected: true });
    press(tree, label);
    expect(removeFromQueue).toHaveBeenCalledWith('e1');
  });

  it('has no queue button when the card is given nothing to queue', () => {
    expect(() => findPressable(card(null), 'Folge 1 zur Warteschlange hinzufügen')).toThrow(
      'No pressable',
    );
  });
});
