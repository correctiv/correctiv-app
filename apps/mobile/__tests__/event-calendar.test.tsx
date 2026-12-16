import { sampleEvents } from '@correctiv/app-core/data/events-sample';

import { EventCalendar } from '@/components/home/EventCalendar';
import { findAllPressable, press, render, renderedText, typeInto } from './support/rendering';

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

describe('the events calendar tools', () => {
  it('filters by title, series and place with the search field', () => {
    const tree = render(<EventCalendar events={EVENTS} onRegister={jest.fn()} now={NOW} />);
    press(tree, 'Suche');
    typeInto(tree, 'Veranstaltungen suchen', 'crimea');
    const text = renderedText(tree);
    expect(text).toContain('Exile Talks: Crimea');
    expect(text).not.toContain('Salon5 Jugendbuchpreis');

    typeInto(tree, 'Veranstaltungen suchen', 'Gelsenkirchen');
    expect(renderedText(tree)).toContain('Gen Z regelt das');
    typeInto(tree, 'Veranstaltungen suchen', 'Exile Talks');
    expect(renderedText(tree)).toContain('Exile Talks: Crimea');

    typeInto(tree, 'Veranstaltungen suchen', 'does not exist');
    expect(renderedText(tree)).toContain('Keine Termine gefunden');
    typeInto(tree, 'Veranstaltungen suchen', '');
    expect(renderedText(tree)).toContain('Salon5 Jugendbuchpreis');
  });

  it('filters by event kind with chips', () => {
    const tree = render(<EventCalendar events={EVENTS} onRegister={jest.fn()} now={NOW} />);
    press(tree, 'Filtern nach Art');
    press(tree, 'Vorführung');
    const text = renderedText(tree);
    expect(text).toContain('Akten des Missbrauchs');
    expect(text).not.toContain('Exile Talks: Crimea');

    press(tree, 'Vortrag');
    expect(renderedText(tree)).toContain('Exile Talks: Crimea');
    press(tree, 'Alle');
    expect(renderedText(tree)).toContain('Akten des Missbrauchs');
  });

  it('switches between list and month view', () => {
    const tree = render(<EventCalendar events={EVENTS} onRegister={jest.fn()} now={NOW} />);
    expect(renderedText(tree)).toContain('November 2026');
    press(tree, 'Ansicht');
    const month = renderedText(tree);
    expect(month).toContain('Mo');
    expect(month).toContain('So');
    expect(month).toContain('November 2026');
    press(tree, 'Nächster Monat');
    expect(renderedText(tree)).toContain('Dezember 2026');
    press(tree, 'Ansicht');
    expect(renderedText(tree)).toContain('November 2026');
  });
});
