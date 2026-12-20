// Section 3: plain list rows for the legal reasons a site might block a whole place.
// No cards here on purpose. See the guardrail note at the top of style.css.

import { el } from '../lib/dom.js';

const CARDS = [
  {
    tag: 'privacy law',
    place: 'EU visitor, small US news site',
    does: 'The site blocks every EU IP.',
    why: 'GDPR doesn\'t say block Europeans. It says follow these rules or pay big fines. Consent banners, deletion requests, and lawyers all cost money, so in 2018 a bunch of US news sites blocked EU visitors instead. Losing a few readers was cheaper than the paperwork.',
  },
  {
    tag: 'sanctions',
    place: 'Visitor in Iran, US game store',
    does: 'The store blocks the whole country.',
    why: 'US sanctions rules limit what US companies can sell or provide to Iran, and payment processors and app stores add their own checks on top. The store can\'t tell who is who, so it blocks the range and moves on.',
  },
  {
    tag: 'age law',
    place: 'UK visitor, adult site',
    does: 'The site asks for ID or blocks.',
    why: 'The UK Online Safety Act requires strong age checks for porn and some other content. Building that is expensive and awkward, so some sites just block UK visitors instead.',
  },
  {
    tag: 'age law',
    place: 'Australian under 16, social app',
    does: 'The app blocks new accounts or checks age.',
    why: 'Australia requires many social platforms to keep under 16s off. Platforms have to take reasonable steps, and blocking is one of the blunt ones. (Not the elegant one, just the blunt one.)',
  },
  {
    tag: 'content law',
    place: 'German visitor, site with banned symbols',
    does: 'The site blocks the content or the country.',
    why: 'Germany bans Nazi symbols and Holocaust denial. A site that hosts that stuff can get in real trouble there, so it may geoblock Germany rather than police every single post.',
  },
  {
    tag: 'data law',
    place: 'Visitor in a country with data localisation',
    does: 'The service doesn\'t launch there.',
    why: 'Some countries require certain data to stay inside the country. A small app can\'t afford a local data center and lawyers, so it just doesn\'t operate there. Simpler that way.',
  },
];

export function mountLaws(root) {
  const list = el(
    'div',
    { class: 'law-list' },
    ...CARDS.map((card) => {
      const hint = el('span', { class: 'law-hint' }, 'tap for the reason');
      const button = el(
        'button',
        {
          type: 'button',
          class: 'law-row',
          'aria-expanded': 'false',
          onclick: () => {
            const open = button.classList.toggle('open');
            button.setAttribute('aria-expanded', open ? 'true' : 'false');
            hint.textContent = open ? 'tap to close' : 'tap for the reason';
          },
        },
        el(
          'span',
          { class: 'law-head' },
          el('span', { class: 'law-place' }, card.place),
          el('span', { class: 'law-tag' }, card.tag),
        ),
        el('span', { class: 'law-does' }, card.does),
        el('span', { class: 'law-why' }, card.why),
        hint,
      );
      return button;
    }),
  );

  root.append(
    list,
    el('p', { class: 'muted small' }, 'Tap a row. Common reasons only, sites invent new ones all the time.'),
  );
}
