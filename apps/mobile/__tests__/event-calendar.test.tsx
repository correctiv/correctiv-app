import { sampleEvents } from '@correctiv/app-core/data/events-sample';

import { EventCalendar } from '@/components/home/EventCalendar';
import { findAllPressable, press, render, renderedText } from './support/rendering';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

const NOW = new Date('2026-11-21T12:00:00');
const EVENTS = sampleEvents(NOW);

describe('the events calendar', () => {
  it('offers sign-up under upcoming events', () => {
    const tree = render(<EventCalendar events={EVENTS} onRegister={jest.fn()} now={NOW} />);
    expect(renderedText(tree)).toContain('Exile Talks: Crimea');
    expect(findAllPressable(tree, 'Für Exile Talks: Crimea anmelden').length).toBeGreaterThan(0);
  });

  it('lists past events without a sign-up button after the bar is pressed', () => {
    const tree = render(<EventCalendar events={EVENTS} onRegister={jest.fn()} now={NOW} />);
    press(tree, 'Anstehend');
    const text = renderedText(tree);
    expect(text).toContain('Exile Talks: Belarus');
    expect(text).not.toContain('Exile Talks: Crimea');
    expect(text).not.toContain('Anmelden');
  });
});
