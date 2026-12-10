import { videoSamples } from '@correctiv/app-core/data/samples/videos';

import type { Video } from '@correctiv/app-core/types/models';

import { MediaCard } from '@/components/media/MediaCard';
import { render, renderedText } from './support/rendering';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

const VIDEO: Video = { ...videoSamples.of('youtube'), durationSec: 754 };

describe('a video tile', () => {
  it('names the host and the duration in the badge', () => {
    const text = renderedText(render(<MediaCard video={VIDEO} onPress={jest.fn()} tile />));
    expect(text).toContain('YouTube');
    expect(text).toContain('12:34');
  });

  it('takes the host from the data, not from the component', () => {
    const video = { ...VIDEO, provider: { label: 'Example Host' } };
    const text = renderedText(render(<MediaCard video={video} onPress={jest.fn()} tile />));
    expect(text).toContain('Example Host');
    expect(text).not.toContain('YouTube');
  });

  it('shows only the duration when no host is set', () => {
    const video: Video = { ...VIDEO, provider: undefined };
    const text = renderedText(render(<MediaCard video={video} onPress={jest.fn()} tile />));
    expect(text).toContain('12:34');
    expect(text).not.toContain('YouTube');
  });
});
