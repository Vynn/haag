/*
  Kurragömma glance: where everyone is, on a clock face. A hand for each
  person points at a zone, or at one of five states between zones. It asks
  for the screen for a while after someone arrives at or leaves a zone.
  Reads zones and people, and direction of travel from Home Assistant's
  Proximity and iCloud3 where there is one.
  License: GPL-3.0
*/

// The face, loaded with this file's cache tag (a relative import would drop it).
const faceUrl = new URL('./face.js', import.meta.url);
faceUrl.search = new URL(import.meta.url).search;
const { Face, STYLE, TEMPLATE, SCENE, CASE, sectionsFor } = await import(faceUrl.href);

const MINUTE = 60 * 1000, DAY = 24 * 60 * MINUTE;
const ASK = 10 * MINUTE;      // on screen after an arrival or departure
const LINGER = 30 * MINUTE;   // stopped outside every zone for this long
const VISITS = 10 * DAY;      // how far back a visit counts; the recorder's default
const FAR = 150;              // km from Home past which someone outside every zone is Wayward; iCloud3's FarAway line

const HOME = 'zone.home';
// The states, clockwise after the zones, so Wayward follows the farthest and
// On the Move ends beside Home.
const STATES = { wayward: 'Wayward', cheeky: 'Being Cheeky', wander: 'Wandering', linger: 'Lingering', move: 'On the Move' };
// Words for icons, for zones that share one. The house is left out: "Homes"
// would be wrong.
const ICONS = { 'mdi:school': 'School', 'mdi:briefcase': 'Work', 'mdi:office-building': 'Work', 'mdi:store': 'Shop', 'mdi:cart': 'Shop',
  'mdi:dumbbell': 'Gym', 'mdi:weight-lifter': 'Gym' };

const norm = s => String(s ?? '').trim().toLowerCase();
const isStationary = id => id.startsWith('zone.ic3_stat');   // iCloud3's, made where someone stops

// Kilometers between two places with coordinates; Infinity without.
function distance(a, b) {
  const [la, lo, lb, lp] = [a?.latitude, a?.longitude, b?.latitude, b?.longitude].map(v => Number(v ?? NaN) * Math.PI / 180);
  const h = Math.sin((lb - la) / 2) ** 2 + Math.cos(la) * Math.cos(lb) * Math.sin((lp - lo) / 2) ** 2;
  return Number.isFinite(h) ? 12742 * Math.asin(Math.min(1, Math.sqrt(h))) : Infinity;
}

// The zones that can be on the face, Home apart. `alone`: one with a
// Proximity entry, which doesn't share a section.
function readZones(hass, watched) {
  const home = hass.states[HOME]?.attributes;
  return Object.keys(hass.states).filter(id => id.startsWith('zone.') && id !== HOME && !isStationary(id)).flatMap(id => {
    const a = hass.states[id].attributes, name = String(a.friendly_name ?? id.slice(5)).trim();
    return a.passive ? [] : [{ id, name, word: ICONS[a.icon], km: distance(home, a), alone: watched.has(norm(name)) }];
  });
}

/**
 * Where a person is: a zone's ID, 'out' (outside every zone), or null when
 * Home Assistant doesn't know. A person's state is their zone's name; where
 * zones share it, the person's `in_zones` or coordinates tell them apart.
 * `odd`: a state that names no zone there is, as while zones load or when
 * one of iCloud3's has just gone.
 */
function locate(hass, id) {
  const st = hass.states[id], s = st?.state;
  if (!s || s === 'unknown' || s === 'unavailable') return { at: null };
  if (s === 'home') return { at: HOME };
  if (s === 'not_home') return { at: 'out' };
  const named = Object.keys(hass.states).filter(z => z.startsWith('zone.') && norm(hass.states[z].attributes.friendly_name) === norm(s));
  if (!named.length) return { at: 'out', odd: true };
  const inside = named.filter(z => st.attributes.in_zones?.includes(z));
  const far = z => distance(st.attributes, hass.states[z].attributes);
  const at = (inside.length ? inside : named).reduce((a, b) => far(b) < far(a) ? b : a);
  return { at: hass.states[at].attributes.passive ? 'out' : at };
}

/**
 * Each person's direction sensors: { person_id: { proximity, icloud3 } }.
 * Proximity (core) makes one for everything an entry tracks, its unique ID
 * "<entry>_<tracked>_dir_of_travel", tracked by registry ID. iCloud3 makes
 * one for each device, its unique ID the tracker's with "_dir_of_travel".
 */
function findDirections(hass, entities, people) {
  const entry = new Map(entities.map(e => [e.entity_id, e]));
  const live = entities.filter(e => ['proximity', 'icloud3'].includes(e.platform) && !e.disabled_by && hass.states[e.entity_id]);
  return Object.fromEntries(people.map(id => {
    const own = [id, ...(hass.states[id]?.attributes.device_trackers ?? [])].map(t => entry.get(t) ?? { entity_id: t });
    const pick = (platform, match) => live.filter(e => e.platform === platform && own.some(t => match(e, t))).map(e => e.entity_id);
    return [id, {
      proximity: pick('proximity', (e, t) => e.translation_key === 'dir_of_travel'
        && [t.id, t.entity_id].some(key => key && String(e.unique_id).endsWith(`_${key}_dir_of_travel`))),
      icloud3: pick('icloud3', (e, t) => t.platform === 'icloud3' && e.unique_id === `${t.unique_id}_dir_of_travel`),
    }];
  }));
}

// Outside every zone and past the line, by the person's coordinates, or by
// iCloud3 without them: it says FarAway past 150 km, moving or not.
function isFar(hass, id, { icloud3 }) {
  const km = distance(hass.states[HOME]?.attributes, hass.states[id]?.attributes);
  return km < Infinity ? km > FAR : icloud3.some(s => hass.states[s]?.state === 'FarAway');
}

// What someone outside every zone, and short of the line, is doing:
// { key, until }, `until` being when a stop becomes lingering.
function travel(hass, id, { proximity, icloud3 }, now) {
  const states = ids => ids.map(s => hass.states[s]).filter(Boolean);
  const px = states(proximity), ic = states(icloud3).map(s => s.state);
  if (px.some(s => ['towards', 'away_from'].includes(s.state)) || ic.some(s => /^(Towards|AwayFrom)/.test(s))) return { key: 'move' };
  if (ic.includes('inStatZone')) return { key: 'linger' };
  // A stop starts outside the zones: not while they were still in one.
  const left = Date.parse(hass.states[id].last_changed);
  const until = Math.min(...px.filter(s => s.state === 'stationary').map(s => Math.max(Date.parse(s.last_changed), left) + LINGER));
  return until <= now ? { key: 'linger' } : { key: 'wander', until };
}

/**
 * Zones that share a section: those with the same name, or with icons that
 * share a word; one with a Proximity entry stays on its own. A section sits
 * at its nearest zone's distance, under its name, or the word they share.
 */
function group(zones) {
  const groups = [];
  for (const z of zones) {
    const same = o => !z.alone && !o.alone && (norm(o.name) === norm(z.name) || (z.word && o.word === z.word));
    const joins = groups.filter(g => g.some(same));
    for (const g of joins) groups.splice(groups.indexOf(g), 1);
    groups.push([...joins.flat(), z]);
  }
  return groups.map(g => {
    const [near] = g.sort((a, b) => a.km - b.km), named = g.every(z => norm(z.name) === norm(near.name));
    return { name: named ? near.name : g.find(z => z.word).word, km: near.km, zones: g.map(z => z.id) };
  });
}

class Kurragoemma extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${STYLE}</style>${TEMPLATE}`;
    this._stage = root.querySelector('.stage');
    this._face = new Face(this._stage);
    this._seen = new Map();    // zone → when someone was last in it, as seen here
    this._visits = new Map();  // zone's name → the same, from the recorder
    this._last = new Map();    // person → the zone they were in, 'out', or null when not known
    this._shown = new Map();   // person → what their hand last pointed at
    this.addEventListener('haag-visible', () => this._visible());
  }

  // ----- Glance API (docs/glances.md) -----

  set haag(haag) {
    this._haag = haag;
    this._visible();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) this._start();
    this._update();
  }

  // Between glances: the case's two tones, the clock face as the scene. The
  // hands move once it's over.
  parts() {
    const a = this._haag.layout.angle;
    return {
      wedges: [{ from: 180 - a, to: 360 - a, color: CASE[0] }, { from: 360 - a, to: 540 - a, color: CASE[1] }],
      scene: [...this.shadowRoot.querySelectorAll(SCENE)],
      done: () => requestAnimationFrame(() => this._settle()),
    };
  }

  connectedCallback() {
    this._resize = new ResizeObserver(() => { if (this._face.resize()) this._update(); });
    this._resize.observe(this._stage);
    // Names are measured, so draw again once the typeface has loaded.
    document.fonts.ready.then(() => { if (this.isConnected) { this._face.stale(); this._update(); } });
    this._tick();
  }

  disconnectedCallback() {
    this._resize?.disconnect();
    clearTimeout(this._minute);
    clearTimeout(this._timer);
  }

  // ----- Data -----

  // Read once: who tracks whom, which zones have a Proximity entry, and
  // when each zone was last visited.
  async _start() {
    const hass = this._hass, people = this._haag.providers.people.ids;
    this._dirs = findDirections(hass, this._haag.registry.entities, people);
    this._watched = new Set();
    const now = Date.now(), ask = msg => hass.callWS(msg).catch(() => null);
    const [entries, history] = await Promise.all([
      ask({ type: 'config_entries/get', domain: 'proximity' }),
      people.length ? ask({ type: 'history/history_during_period', start_time: new Date(now - VISITS).toISOString(), entity_ids: people,
        minimal_response: true, no_attributes: true }) : null,
    ]);
    // An entry is named after its zone; its sensors don't say which that is.
    for (const e of Array.isArray(entries) ? entries : []) this._watched.add(norm(e.title));
    // Each state lasted until the next: seconds in `lc`, or `lu` when they're the same.
    for (const list of Object.values(history ?? {})) {
      (Array.isArray(list) ? list : []).forEach(({ s }, i) => {
        const next = list[i + 1], end = next ? (next.lc ?? next.lu) * 1000 : now;
        this._visits.set(norm(s), Math.max(this._visits.get(norm(s)) ?? 0, end));
      });
    }
    this._update();
  }

  // When someone was last in a section's zones; 0 if not in the last ten days.
  _visited(section, zones, now) {
    const at = Math.max(...section.zones.map(id =>
      Math.max(this._seen.get(id) ?? 0, this._visits.get(norm(zones.find(z => z.id === id).name)) ?? 0)));
    return at >= now - VISITS ? at : 0;
  }

  // The sections, clockwise from Home: the zones by distance, then the
  // states this household can show, and any someone is in. Past what fits,
  // the zones visited longest ago hide, the nearest first on a tie; one
  // someone is in never does.
  _sections(zones, here, now) {
    const tracked = Object.values(this._dirs).some(d => d.proximity.length || d.icloud3.length);
    const shows = { wayward: this._gps, cheeky: true, wander: true, linger: tracked, move: tracked };
    const states = Object.keys(STATES).filter(k => shows[k] || here.has(k));
    const room = sectionsFor(this._face.px, states.map(k => STATES[k])) - 1 - states.length;
    const all = group(zones).map(g => ({ ...g, now: g.zones.some(z => here.has(z)), seen: this._visited(g, zones, now) }))
      .sort((a, b) => b.now - a.now || b.seen - a.seen || b.km - a.km);
    return [{ name: 'Home', zones: [HOME] }, ...all.filter((g, i) => i < room || g.now).sort((a, b) => a.km - b.km),
      ...states.map(k => ({ name: STATES[k], zones: [k] }))];
  }

  _update() {
    const hass = this._hass, haag = this._haag;
    if (!hass || !haag || !this._dirs) return;
    const now = Date.now(), zones = readZones(hass, this._watched), ids = haag.providers.people.ids;
    // Wayward stays on the face once a GPS tracker has been seen.
    this._gps ||= ids.some(id => (hass.states[id]?.attributes.device_trackers ?? []).some(t => hass.states[t]?.attributes.source_type === 'gps'));
    let next = Infinity, moved = false;
    const people = ids.map(id => {
      const { at, odd } = locate(hass, id);
      // Arriving at or leaving a zone, both sides known: not a restart, and
      // not a move between the states outside zones. An odd state waits for
      // the next.
      const zone = at && isStationary(at) ? 'out' : at, was = this._last.get(id);
      if (!odd) {
        moved ||= !!was && !!zone && was !== zone;
        this._last.set(id, zone);
      }
      const t = zone === 'out' && isFar(hass, id, this._dirs[id]) ? { key: 'wayward' }
        : at === 'out' ? travel(hass, id, this._dirs[id], now) : { key: at === null ? 'cheeky' : isStationary(at) ? 'linger' : at };
      if (t.until > now) next = Math.min(next, t.until);
      return { id, name: hass.states[id]?.attributes.friendly_name ?? id.slice(7), color: haag.colorOf(id) ?? 'var(--brass)', key: t.key };
    });
    const here = new Set(people.map(p => p.key));
    for (const z of zones) if (here.has(z.id)) this._seen.set(z.id, now);

    // What's read from here on. Zones come and go, so the list is made again.
    haag.watch([...ids, ...Object.values(this._dirs).flatMap(d => [...d.proximity, ...d.icloud3]),
      ...Object.keys(hass.states).filter(id => id.startsWith('zone.'))]);

    if (moved) this._until = now + ASK;
    const wants = haag.easterEggs !== false && this._until > now;
    if (wants !== !!this._wants) {
      this._wants = wants;
      if (wants) haag.request();
      else haag.release();
    }
    if (wants) next = Math.min(next, this._until);
    clearTimeout(this._timer);
    if (next < Infinity) this._timer = setTimeout(() => this._update(), next - now + 50);

    this._people = people;
    if (this._face.px) this._sect = this._sections(zones, here, now);
    this._draw();
  }

  // ----- Drawing -----

  // Off screen, or between glances, hands stay where they last pointed, and
  // swing to their places once the glance is seen.
  _draw() {
    const P = this._sect;
    if (!P || !this._people) return;
    const find = key => P.findIndex(s => s.zones.includes(key));
    const live = this._haag.visible && !this._waiting && !this.hasAttribute('between');
    const people = this._people.map(p => {
      const was = this._shown.get(p.id), key = live || was === undefined || find(was) < 0 ? p.key : was;
      this._shown.set(p.id, key);
      return { ...p, at: find(key) };
    });
    this._face.draw({ names: P.map(s => s.name), people, swing: live,
      label: this._people.map(p => `${p.name}: ${P[find(p.key)].name}`).join('. ') });
    this._placeClock();
  }

  _visible() {
    const on = !!this._haag.visible;
    this._stage.classList.toggle('paused', !on);
    this._waiting = on;
    // Håg marks the glance `between` right after this, when there's a
    // transition; it ends with done().
    if (on) requestAnimationFrame(() => { if (!this.hasAttribute('between')) this._settle(); });
  }

  // On screen and at rest: hands may move.
  _settle() {
    if (!this._haag.visible) return;
    this._waiting = false;
    this._draw();
  }

  // Håg's clock, centered, so placed again as its width changes.
  _placeClock() {
    const at = this._haag && this._face.clock(this._haag.clock.measure);
    if (at) this._haag.clock.place(at);
  }

  _tick() {
    clearTimeout(this._minute);
    this._placeClock();
    this._minute = setTimeout(() => this._tick(), MINUTE - Date.now() % MINUTE + 100);   // once Håg's clock has ticked
  }
}

if (!customElements.get('haag-kurragoemma')) customElements.define('haag-kurragoemma', Kurragoemma);
