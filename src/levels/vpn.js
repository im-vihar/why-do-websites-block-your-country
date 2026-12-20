// Section 4: toggle a few signals and watch a simplified VPN detection score.

import { el } from '../lib/dom.js';

const HOME = 'Australia';
const TARGET = 'Japan';
const HOME_IP = '203.0.113.7';
const TARGET_IP = '192.0.2.88';

export function mountVpn(root) {
  const vpn = el('input', { type: 'checkbox' });
  const gps = el('input', { type: 'checkbox' });
  const card = el('input', { type: 'checkbox' });
  vpn.checked = true;

  const riskNumber = el('b');
  const riskFill = el('div', { class: 'risk-fill' });
  const riskNote = el('p', { class: 'risk-note', 'aria-live': 'polite' });
  const verdict = el('div', { class: 'vpn-verdict', 'aria-live': 'polite' });
  const signals = el('ul', { class: 'signals' });

  function evaluate() {
    const usingVpn = vpn.checked;
    const gpsMatches = gps.checked;
    const cardMatches = card.checked;

    let risk = 10;
    if (usingVpn) {
      risk = 50;
      risk += gpsMatches ? -15 : 25;
      risk += cardMatches ? -15 : 20;
    } else {
      if (gpsMatches) risk += 15;
      if (cardMatches) risk += 10;
    }
    risk = Math.max(0, Math.min(100, risk));

    riskNumber.textContent = `${risk} / 100`;
    riskFill.style.width = `${risk}%`;
    riskFill.className = 'risk-fill ' + (risk < 35 ? 'low' : risk < 65 ? 'mid' : 'high');
    riskNote.textContent =
      risk < 35
        ? 'Low. Nothing looks too weird here.'
        : risk < 65
          ? 'Medium. The site might ask for a bit more.'
          : 'High. The site is probably going to say no.';

    let kind;
    let title;
    let body;

    if (!usingVpn) {
      kind = risk < 35 ? 'is-ok' : 'is-warn';
      title = risk < 35 ? 'Allowed, but you get the Australian catalogue' : 'Extra check first';
      body =
        risk < 35
          ? `Your IP says ${HOME}, so the site serves you the ${HOME} version. No VPN, no cat and mouse. Simple.`
          : `Your IP says ${HOME}, but the GPS and card say ${TARGET}. That mix looks odd, so the site may ask for a check first.`;
    } else if (risk < 35) {
      kind = 'is-ok';
      title = 'Allowed. You look like a local.';
      body = `The IP, GPS, and card all say ${TARGET}. The site hasn't got an obvious reason to block this session.`;
    } else if (risk < 65) {
      kind = 'is-warn';
      title = 'Extra check. Captcha, login, or card check.';
      body = 'One or two things don\'t match. The site might not block you outright, but it\'ll make you prove you\'re a normal user.';
    } else {
      kind = 'is-bad';
      title = 'Blocked. Too many things don\'t line up.';
      body = `The site sees a ${TARGET} IP that belongs to a datacenter, plus other signals that don't fit a normal ${TARGET} home. So it says no.`;
    }

    verdict.className = 'vpn-verdict ' + kind;
    verdict.replaceChildren(el('b', {}, title), el('p', {}, body));

    const rows = [
      usingVpn
        ? ['bad', `IP: ${TARGET_IP} (${TARGET}), but it's a datacenter range, not a home ISP.`]
        : ['good', `IP: ${HOME_IP} (${HOME}), from a normal home ISP.`],
      usingVpn
        ? ['bad', 'Shared IP: lots of other accounts have used this same address. Bit crowded.']
        : ['good', 'Shared IP: this address isn\'t shared with a crowd.'],
      usingVpn
        ? gpsMatches
          ? ['good', `GPS: ${TARGET}, which matches the IP.`]
          : ['bad', `GPS: ${HOME}, which doesn't match the IP.`]
        : gpsMatches
          ? ['bad', `GPS: ${TARGET}, which doesn't match the IP.`]
          : ['good', `GPS: ${HOME}, which matches the IP.`],
      usingVpn
        ? cardMatches
          ? ['good', `Card: billing country is ${TARGET}, which matches the IP.`]
          : ['bad', `Card: billing country is ${HOME}, which doesn't match the IP.`]
        : cardMatches
          ? ['bad', `Card: billing country is ${TARGET}, which doesn't match the IP.`]
          : ['good', `Card: billing country is ${HOME}, which matches the IP.`],
      ['note', `Timezone: the browser still says ${HOME}. Some sites check this, some don't bother.`],
    ];

    signals.replaceChildren(...rows.map(([type, text]) => el('li', { class: type }, text)));
  }

  vpn.addEventListener('change', evaluate);
  gps.addEventListener('change', evaluate);
  card.addEventListener('change', evaluate);

  const reset = el(
    'button',
    {
      type: 'button',
      class: 'btn-secondary',
      onclick: () => {
        vpn.checked = true;
        gps.checked = false;
        card.checked = false;
        evaluate();
      },
    },
    'reset, no judgement',
  );

  const left = el(
    'div',
    { class: 'vpn-col' },
    el('p', { class: 'col-label' }, 'your setup'),
    el('p', { class: 'vpn-scene' }, `You're in ${HOME}. The site only really works with the ${TARGET} catalogue, which is the whole problem.`),
    el('label', { class: 'toggle' }, vpn, ` VPN on, exit node in ${TARGET}`),
    el('label', { class: 'toggle' }, gps, ` GPS says ${TARGET}`),
    el('label', { class: 'toggle' }, card, ` Card billing country is ${TARGET}`),
    reset,
  );

  const right = el(
    'div',
    { class: 'vpn-col' },
    el('p', { class: 'col-label' }, 'what the site sees'),
    el(
      'div',
      { class: 'risk' },
      el('div', { class: 'risk-head' }, el('span', {}, 'Detection risk'), riskNumber),
      el('div', { class: 'risk-bar' }, riskFill),
      riskNote,
    ),
    verdict,
    signals,
  );

  root.append(
    el('div', { class: 'vpn-grid' }, left, right),
    el(
      'p',
      { class: 'muted small' },
      'This is a simplified model, by the way. Real sites use more signals, and real false positives happen to people who aren\'t using a VPN at all. Unlucky, but real.',
    ),
  );

  evaluate();
}
