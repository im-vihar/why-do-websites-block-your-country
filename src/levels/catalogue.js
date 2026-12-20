// Section 2: a fake catalogue with different rights in each country.

import { el } from '../lib/dom.js';

const COUNTRIES = [
  { code: 'US', name: 'United States' },
  { code: 'UK', name: 'United Kingdom' },
  { code: 'JP', name: 'Japan' },
  { code: 'BR', name: 'Brazil' },
  { code: 'IN', name: 'India' },
];

const SHOWS = [
  { id: 'space', title: 'Space Heist', kind: 'Sci-fi' },
  { id: 'dragon', title: 'Dragon School', kind: 'Fantasy' },
  { id: 'sea', title: 'The Quiet Sea', kind: 'Drama' },
  { id: 'goal', title: 'Goal Machine', kind: 'Football doc' },
  { id: 'kitchen', title: 'Kitchen Chaos', kind: 'Reality' },
  { id: 'bus', title: 'Night Bus', kind: 'Thriller' },
];

const RIGHTS = {
  US: {
    space: { ok: true, why: 'Streamly bought the US rights from the studio.' },
    dragon: { ok: true, why: 'Streamly made it, so it owns it worldwide. Handy.' },
    sea: { ok: false, why: 'The US rights went to another service. Ouch.' },
    goal: { ok: true, why: 'The league sold the US rights to Streamly.' },
    kitchen: { ok: false, why: 'Another service outbid Streamly in the US. It happens.' },
    bus: { ok: true, why: 'Streamly picked up the US rights.' },
  },
  UK: {
    space: { ok: true, why: 'The UK rights were sold separately, and Streamly got them.' },
    dragon: { ok: true, why: 'Streamly original, so it\'s everywhere Streamly is.' },
    sea: { ok: true, why: 'A UK broadcaster has it, and Streamly shares it here.' },
    goal: { ok: false, why: 'The league sold UK clips to a sports app.' },
    kitchen: { ok: true, why: 'Streamly UK has the rights.' },
    bus: { ok: false, why: 'No UK deal yet. Nobody\'s bought it.' },
  },
  JP: {
    space: { ok: false, why: 'The Japanese rights went to a local streaming service.' },
    dragon: { ok: true, why: 'Streamly original, so it\'s just there.' },
    sea: { ok: false, why: 'Not sold in Japan yet. Still sitting there.' },
    goal: { ok: false, why: 'The league Japan deal is exclusive to a TV app.' },
    kitchen: { ok: true, why: 'Streamly Japan picked it up.' },
    bus: { ok: true, why: 'Streamly Japan bought it.' },
  },
  BR: {
    space: { ok: true, why: 'Streamly has the Brazilian rights.' },
    dragon: { ok: true, why: 'Streamly original, so it\'s just there.' },
    sea: { ok: true, why: 'A Brazilian partner has it, and Streamly shares it.' },
    goal: { ok: false, why: 'The Brazil rights are with a free TV channel.' },
    kitchen: { ok: false, why: 'Not licensed in Brazil, so it doesn\'t show up.' },
    bus: { ok: true, why: 'Streamly Brazil bought it.' },
  },
  IN: {
    space: { ok: true, why: 'Streamly India has the rights.' },
    dragon: { ok: true, why: 'Streamly original, so it\'s just there.' },
    sea: { ok: false, why: 'The India rights are with a local service.' },
    goal: { ok: true, why: 'The league bundled India into a bigger deal with Streamly.' },
    kitchen: { ok: true, why: 'Streamly India has it.' },
    bus: { ok: false, why: 'No India deal yet, so it\'s missing here.' },
  },
};

export function mountCatalogue(root) {
  const tabs = el('div', { class: 'cat-tabs', role: 'group', 'aria-label': 'Pick a country' });
  const summary = el('p', { class: 'cat-summary', 'aria-live': 'polite' });
  const grid = el('div', { class: 'show-list' });
  const tabEls = {};

  for (const country of COUNTRIES) {
    const button = el(
      'button',
      {
        type: 'button',
        class: 'tab',
        'aria-pressed': 'false',
        onclick: () => render(country.code),
      },
      country.name,
    );
    tabEls[country.code] = button;
    tabs.append(button);
  }

  function render(code) {
    const country = COUNTRIES.find((item) => item.code === code);
    const table = RIGHTS[code];
    const available = SHOWS.filter((show) => table[show.id].ok).length;

    for (const [tabCode, button] of Object.entries(tabEls)) {
      button.classList.toggle('on', tabCode === code);
      button.setAttribute('aria-pressed', tabCode === code ? 'true' : 'false');
    }

    summary.textContent = `Streamly in ${country.name}: ${available} of ${SHOWS.length} shows. Tap a show and it'll tell you why.`;

    grid.replaceChildren(
      ...SHOWS.map((show) => {
        const row = table[show.id];
        const elsewhere = COUNTRIES.filter(
          (other) => other.code !== code && RIGHTS[other.code][show.id].ok,
        ).map((other) => other.name);

        const card = el(
          'button',
          {
            type: 'button',
            class: 'show-row',
            'aria-expanded': 'false',
            onclick: () => {
              const open = card.classList.toggle('open');
              card.setAttribute('aria-expanded', open ? 'true' : 'false');
            },
          },
          el(
            'span',
            { class: 'show-top' },
            el('b', {}, show.title),
            el('span', { class: 'show-status ' + (row.ok ? 'ok' : 'no') }, row.ok ? 'available' : 'not here'),
          ),
          el('span', { class: 'show-kind' }, show.kind),
          el('span', { class: 'show-why' }, row.why),
          el(
            'span',
            { class: 'show-else' },
            elsewhere.length
              ? `Also on Streamly in: ${elsewhere.join(', ')}.`
              : 'Not on Streamly anywhere else in this toy, sadly.',
          ),
        );

        return card;
      }),
    );
  }

  render('US');

  root.append(
    tabs,
    summary,
    grid,
    el('p', { class: 'muted small' }, 'All six shows are fake, but this is really how the contracts work. Try the same show in another country and watch it vanish.'),
  );
}
