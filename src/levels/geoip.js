// Section 1: fake geo-IP lookup. All addresses come from ranges reserved for examples.

import { el } from '../lib/dom.js';

const SITE = 'Streamly';

// 192.0.2.0/24, 198.51.100.0/24, and 203.0.113.0/24 are reserved for examples.
// The 203.0.113.0/24 block is split in half here to show that ranges can be small.
const PLACES = [
  {
    country: 'Japan',
    ip: '192.0.2.45',
    cidr: '192.0.2.0/24',
    city: 'Tokyo area',
    isp: 'Example Fiber',
    allowed: true,
  },
  {
    country: 'Germany',
    ip: '198.51.100.23',
    cidr: '198.51.100.0/24',
    city: 'Berlin area',
    isp: 'Example Telecom',
    allowed: false,
  },
  {
    country: 'Brazil',
    ip: '203.0.113.7',
    cidr: '203.0.113.0/25',
    city: 'Sao Paulo area',
    isp: 'Example Net',
    allowed: true,
  },
  {
    country: 'South Korea',
    ip: '203.0.113.200',
    cidr: '203.0.113.128/25',
    city: 'Seoul area',
    isp: 'Example Broadband',
    allowed: false,
  },
];

function ipToInt(ip) {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  let n = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const value = Number(part);
    if (value > 255) return null;
    n = n * 256 + value;
  }
  return n;
}

function inCidr(ip, cidr) {
  const [base, bits] = cidr.split('/');
  const address = ipToInt(ip);
  const start = ipToInt(base);
  if (address == null || start == null) return false;
  const size = 2 ** (32 - Number(bits));
  return Math.floor(address / size) === Math.floor(start / size);
}

function findPlace(ip) {
  return PLACES.find((place) => inCidr(ip, place.cidr)) || null;
}

export function mountGeoip(root) {
  const input = el('input', {
    class: 'geo-input',
    type: 'text',
    value: PLACES[0].ip,
    'aria-label': 'Fake IP address to look up',
    spellcheck: 'false',
  });
  const list = el('ol', { class: 'steps', 'aria-live': 'polite' });
  const verdict = el('div', { class: 'verdict-box' });
  let run = 0;

  function showVerdict(place) {
    if (!place) {
      verdict.className = 'verdict-box unknown';
      verdict.replaceChildren(
        el('span', { class: 'verdict-big' }, 'Probably allowed'),
        el('p', {}, 'The fake database doesn\'t have this address. A lot of sites let unknown IPs through, or ask for an extra check. Not every IP is in the database, it turns out.'),
      );
      return;
    }

    verdict.className = 'verdict-box ' + (place.allowed ? 'ok' : 'bad');
    verdict.replaceChildren(
      el('span', { class: 'verdict-big' }, place.allowed ? 'Available' : 'Blocked'),
      el('p', {}, place.allowed
        ? `${SITE} allows ${place.country}, so the page loads and you get the ${place.country} catalogue. Easy.`
        : `${SITE} blocks ${place.country}. Could be rights, could be a law, could be that the site just hasn't launched there.`),
    );
  }

  function lookup(raw) {
    const ip = raw.trim();
    if (ipToInt(ip) == null) {
      run++;
      list.replaceChildren();
      verdict.className = 'verdict-box bad';
      verdict.replaceChildren(
        el('span', { class: 'verdict-big' }, 'That isn\'t an IPv4 address'),
        el('p', {}, 'Try four numbers with dots, like 198.51.100.23. That\'s the format it\'s after.'),
      );
      return;
    }

    const place = findPlace(ip);
    const steps = place
      ? [
          `Request arrives from ${ip}.`,
          `Look up ${place.cidr} in the geo-IP database.`,
          `Database says ${place.country}, ${place.city}, ${place.isp}.`,
          `${SITE} checks its country list: ${place.country} is ${place.allowed ? 'allowed' : 'blocked'}.`,
        ]
      : [
          `Request arrives from ${ip}.`,
          `Look up ${ip} in the geo-IP database.`,
          'No matching range. Country: unknown.',
          'Unknown usually means "let them in", or one extra check.',
        ];

    const token = ++run;
    list.replaceChildren();
    verdict.className = 'verdict-box';
    verdict.replaceChildren(el('p', { class: 'muted' }, 'Looking it up...'));

    steps.forEach((text, i) => {
      const item = el('li', {}, text);
      list.append(item);
      setTimeout(() => {
        if (token === run) item.classList.add('on');
      }, 220 + i * 300);
    });

    setTimeout(() => {
      if (token === run) showVerdict(place);
    }, 220 + steps.length * 300);
  }

  const form = el(
    'form',
    {
      class: 'geo-form',
      onsubmit: (event) => {
        event.preventDefault();
        lookup(input.value);
      },
    },
    input,
    el('button', { type: 'submit' }, 'look it up'),
  );

  const countryButtons = el(
    'div',
    { class: 'geo-buttons' },
    PLACES.map((place) =>
      el(
        'button',
        {
          type: 'button',
          class: 'btn-secondary',
          onclick: () => {
            input.value = place.ip;
            lookup(place.ip);
          },
        },
        `Someone in ${place.country}`,
      ),
    ),
  );

  const database = el(
    'details',
    { class: 'geo-db' },
    el('summary', {}, 'Peek at the fake database (it\'s tiny)'),
    el(
      'ul',
      {},
      PLACES.map((place) =>
        el('li', {}, `${place.cidr} goes to ${place.country}, ${place.city}, ${place.allowed ? 'allowed' : 'blocked'}.`),
      ),
    ),
  );

  root.append(
    countryButtons,
    form,
    el(
      'div',
      { class: 'geo-grid' },
      el('div', { class: 'geo-col' }, el('p', { class: 'col-label' }, 'the lookup, step by step'), list),
      el('div', { class: 'geo-col' }, el('p', { class: 'col-label' }, 'what the site decides'), verdict),
    ),
    database,
    el('p', { class: 'muted small' }, 'The site never asked for permission, by the way. Your IP just came with the request.'),
  );

  lookup(PLACES[0].ip);
}
