import './style.css';

import { $ } from './lib/dom.js';
import { mountGeoip } from './levels/geoip.js';
import { mountCatalogue } from './levels/catalogue.js';
import { mountLaws } from './levels/laws.js';
import { mountVpn } from './levels/vpn.js';

mountGeoip($('#toy-geoip'));
mountCatalogue($('#toy-catalogue'));
mountLaws($('#toy-laws'));
mountVpn($('#toy-vpn'));
