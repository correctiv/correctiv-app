import { StyleSheet } from 'react-native';

import { sampleEvents } from '@correctiv/app-core/data/events-sample';
import { participateStage } from '@correctiv/app-core/data/participate-stage';

import { EventCalendar } from '@/components/home/EventCalendar';
import { ParticipateStage } from '@/components/home/ParticipateStage';
import { walkHostNodes, render } from './support/rendering';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

function styleOf(tree: ReturnType<typeof render>, text: string) {
  let found: Record<string, unknown> | undefined;
  walkHostNodes(tree, {
    onEnter: (node) => {
      if (!found && node.type === 'Text' && node.text === text) {
        found = StyleSheet.flatten(node.props.style as never) as Record<string, unknown>;
      }
    },
  });
  if (!found) throw new Error(`No text "${text}"`);
  return found;
}

describe('the participation stage', () => {
  it('sets the petition topic large enough for white on the brand red', () => {
    const petition = participateStage.find((card) => card.kind === 'petition');
    if (petition?.kind !== 'petition') throw new Error('no petition sample');
    const tree = render(<ParticipateStage cards={[petition]} onPress={jest.fn()} />);
    // White on #ff5064 is 3.2:1: AA only as large text, which bold starts at 18.66 px.
    expect(styleOf(tree, petition.topic).fontSize).toBeGreaterThanOrEqual(19);
  });
});

describe('the events calendar bar', () => {
  it('is set in the regular weight', () => {
    const now = new Date('2026-11-21T12:00:00');
    const tree = render(
      <EventCalendar events={sampleEvents(now)} onRegister={jest.fn()} now={now} />,
    );
    expect(styleOf(tree, 'Anstehend').fontFamily).toBe('SourceSans3_400Regular');
  });
});
