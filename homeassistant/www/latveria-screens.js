/*
 * Latveria screens: the kitchen iPad and the door tablet.
 *
 * Two dashboard cards with no dependencies and nothing loaded from the
 * internet:
 *
 *   custom:latveria-kitchen-screen   drawn at 1180 x 820, iPad (10th gen)
 *   custom:latveria-door-screen      drawn at 800 x 1340, 8.7" tablet upright
 *
 * Each is drawn at that size and scaled to fit the screen it's on. Entities
 * come from the card's config (homeassistant/dashboards/*.yaml). Anything
 * missing or not paired yet is left out rather than shown as an error.
 *
 * House rule: no locks, garage or alarm here, ever. usable() refuses those
 * domains even if somebody adds one to the config.
 */

const C = {
  blue: '#22B8FF', silver: '#DCE4EE', text: '#F3F6F9', muted: '#A3ADB8', dim: '#7C8691',
  panel: '#101317', line: '#262B32', deep: '#07283A', warm: '#FFD08A', amber: '#FFB547',
};
const FONT = "'Google Sans Flex','Google Sans',Inter,system-ui,-apple-system,Roboto,sans-serif";
const HOUR = 3600e3;
const HOLD_MS = 550;
const BLOCKED = ['lock', 'alarm_control_panel'];
const BLOCKED_COVERS = ['garage', 'door', 'gate'];

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const gone = (s) => !s || s.state === 'unavailable' || s.state === 'unknown';
const arr = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const isNum = (v) => v !== '' && v != null && Number.isFinite(Number(v));

/* ---------- icons ---------- */

const P = {
  pause: '<path d="M9 6v12M15 6v12"/>',
  play: '<path d="M8 5.500l10 6.500-10 6.500z"/>',
  next: '<path d="M6 6l9 6-9 6zM18 6v12"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4"/>',
  micOff: '<path d="M9 9V6a3 3 0 0 1 6 0v5M9.500 13.200A3 3 0 0 0 12 14M6 11a6 6 0 0 0 9.500 4.900M18 11a6 6 0 0 1-.400 2.200M12 17v4M4 4l16 16"/>',
  moon: '<path d="M20 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500z"/>',
  bulb: '<path d="M9 18h6M10 21h4M8 14.500a6 6 0 1 1 8 0c-.800.700-1 1.500-1 2H9c0-.500-.200-1.300-1-2z"/>',
  car: '<path d="M4 16v-3l2-5.500h12l2 5.500v3zM4 13h16"/><circle cx="7.500" cy="16.500" r="1.600"/><circle cx="16.500" cy="16.500" r="1.600"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  back: '<path d="M9 6h11v12H9l-6-6zM12 10l4 4M16 10l-4 4"/>',
  eye: '<path d="M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.600"/>',
  eyeOff: '<path d="M4 4l16 16M9.500 6.400A9.600 9.600 0 0 1 12 6c5.500 0 9 6 9 6a16 16 0 0 1-2.800 3.400M6.300 8A15.600 15.600 0 0 0 3 12s3.500 6 9 6a9.400 9.400 0 0 0 3.600-.700"/>',
};
const CLOUD = 'M7 14a4 4 0 0 1-.400-8A5.500 5.500 0 0 1 17.200 5 4.500 4.500 0 0 1 17 14z';
const SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>';
const DROPS = '<path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/>';
const FLAKES = '<path d="M8 18v.010M12 17v.010M16 18v.010M10 21v.010M14 21v.010"/>';
const cloud = (extra = '') => `<path d="${CLOUD}"/>${extra}`;
const WEATHER = {
  sunny: SUN, 'clear-night': P.moon, partlycloudy: cloud(), cloudy: cloud(), fog: cloud('<path d="M6 17.500h12M8 20.500h8"/>'),
  rainy: cloud(DROPS), pouring: cloud(DROPS), snowy: cloud(FLAKES), 'snowy-rainy': cloud(FLAKES), hail: cloud(FLAKES),
  lightning: cloud('<path d="M12.500 15.500l-2 3h3l-2 3"/>'), 'lightning-rainy': cloud('<path d="M12.500 15.500l-2 3h3l-2 3"/>'),
  windy: '<path d="M3 9h11a2.500 2.500 0 1 0-2.500-2.500M3 13h15a2.500 2.500 0 1 1-2.500 2.500M3 17h7"/>',
};
WEATHER['windy-variant'] = WEATHER.windy;
const WET = {
  rainy: 'Rain', pouring: 'Heavy rain', snowy: 'Snow', 'snowy-rainy': 'Sleet', hail: 'Hail',
  lightning: 'Storms', 'lightning-rainy': 'Storms',
};

const icon = (d, size = 26, color = C.text, width = 1.9) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

// Jarvis's mark: the silver ring with the blue voice bars.
const orb = (size) => {
  const bars = [[-27.9, 16], [-15.9, 36], [-3.9, 52], [8.1, 36], [20.1, 16]]
    .map(([x, h]) => `<rect x="${x}" y="${-h / 2}" width="7.8" height="${h}" rx="3.9" fill="${C.blue}"/>`).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 256 256" aria-hidden="true"><circle cx="128" cy="128" r="83" fill="none" stroke="${C.silver}" stroke-width="14.75"/><g transform="translate(128 128) scale(1.57)">${bars}</g></svg>`;
};

/* ---------- shared base ---------- */

const BASE_CSS = `
:host{display:block;position:relative;overflow:hidden;background:#000;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
*{box-sizing:border-box}
.stage{position:absolute;transform-origin:0 0;background:#000;color:${C.text};font-family:${FONT};overflow:hidden}
.abs{position:absolute}
button{font:inherit;color:inherit;text-align:left;margin:0;padding:0;border:0;background:transparent;cursor:pointer;touch-action:manipulation}
button:active{opacity:.7}
button:focus-visible,input:focus-visible{outline:3px solid ${C.blue};outline-offset:2px}
h1,h2,p{margin:0}
svg{display:block;flex:none}
.num{font-variant-numeric:tabular-nums}
.cut{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.muted{color:${C.muted}}
.row{display:flex;align-items:center}
.box{flex:none;display:block;border:2px solid #4A525C}
.box.on{background:${C.blue};border-color:${C.blue}}
.done{color:${C.dim};text-decoration:line-through}
.veil{position:absolute;left:0;top:0;right:0;bottom:0;background:rgb(0 0 0 / .96)}
.mid{display:flex;align-items:center;justify-content:center}
.toast{position:absolute;left:50%;bottom:40px;transform:translateX(-50%);padding:18px 32px;border-radius:32px;background:#2A2013;color:${C.warm};font-size:24px;line-height:32px;font-weight:600;white-space:nowrap}
`;

class LatveriaScreen extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._subs = new Map();
    this._events = [];
    this._todo = {};
    this._forecast = {};
    this._onResize = () => this._fit();
  }

  setConfig(config) {
    this._config = config || {};
    this._last = undefined;
    if (this._hass) this._update();
  }

  getCardSize() { return 12; }

  connectedCallback() {
    this.shadowRoot.innerHTML = `<style>${BASE_CSS}${this.css || ''}</style><div class="stage" style="width:${this.w}px;height:${this.h}px"></div>`;
    this._stage = this.shadowRoot.querySelector('.stage');
    this._last = undefined;
    this._stage.addEventListener('click', (e) => this._click(e));
    this._stage.addEventListener('pointerdown', (e) => this._down(e));
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) this._stage.addEventListener(t, () => clearTimeout(this._holdTimer));
    this._stage.addEventListener('contextmenu', (e) => e.preventDefault());
    this._stage.addEventListener('submit', (e) => { e.preventDefault(); this._submit(e.target); });
    window.addEventListener('resize', this._onResize);
    this._tick = setInterval(() => this._second(), 1000);
    this._fit();
    requestAnimationFrame(this._onResize);
    if (this._hass) { this._subscribe(); this._update(); }
  }

  disconnectedCallback() {
    window.removeEventListener('resize', this._onResize);
    clearInterval(this._tick);
    clearTimeout(this._holdTimer);
    this._unsubscribe();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._stage || !this.isConnected) return;
    this._subscribe();
    this._update();
  }

  // Scale the drawing to the room left under Home Assistant's own top bar,
  // which is gone once the tablet is in kiosk mode.
  _fit() {
    if (!this._stage) return;
    const box = this.getBoundingClientRect();
    const height = Math.max(200, window.innerHeight - Math.max(0, box.top));
    const width = box.width || window.innerWidth;
    this.style.height = `${height}px`;
    const scale = Math.min(width / this.w, height / this.h);
    this._stage.style.transform = `translate(${(width - this.w * scale) / 2}px,${(height - this.h * scale) / 2}px) scale(${scale})`;
  }

  /* ----- reading Home Assistant ----- */

  // One gate for everything that comes from the config.
  usable(id) {
    if (!id || typeof id !== 'string') return undefined;
    const domain = id.split('.')[0];
    const s = this._hass.states[id];
    if (BLOCKED.includes(domain)) return undefined;
    if (domain === 'cover' && BLOCKED_COVERS.includes(s?.attributes.device_class)) return undefined;
    return gone(s) ? undefined : s;
  }

  get tz() { return this._hass.config.time_zone; }

  time(d, minutes = 'always') {
    const f = this._hass.locale?.time_format;
    const h24 = f === '24';
    const parts = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hourCycle: h24 ? 'h23' : 'h12', timeZone: this.tz })
      .formatToParts(d);
    const get = (t) => parts.find((p) => p.type === t)?.value;
    if (h24) return `${get('hour').padStart(2, '0')}:${get('minute')}`;
    const mm = get('minute');
    const core = minutes === 'auto' && mm === '00' ? get('hour') : `${get('hour')}:${mm}`;
    return minutes === 'clock' ? core : `${core} ${get('dayPeriod')}`;
  }

  dayKey(d) { return new Intl.DateTimeFormat('en-CA', { timeZone: this.tz }).format(d); }

  dayName(d) {
    const days = Math.round((Date.parse(this.dayKey(d)) - Date.parse(this.dayKey(new Date()))) / (24 * HOUR));
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: this.tz }).format(d);
  }

  longDate() {
    return new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: this.tz }).format(new Date());
  }

  todoLists() { return [this._config.list].filter(Boolean); }
  showsPrivate() { return true; }

  _subscribe() {
    const c = this._config;
    if (!c || !this._hass.connection) return;
    const want = new Map();
    if (this.showsPrivate()) {
      for (const id of this.todoLists()) {
        if (this.usable(id)) want.set(`todo ${id}`, [{ type: 'todo/item/subscribe', entity_id: id }, (m) => { this._todo[id] = m.items || []; }]);
      }
    }
    const w = this.usable(c.weather);
    if (w) {
      const f = w.attributes.supported_features || 0;
      for (const [type, bit] of [['daily', 1], ['hourly', 2]]) {
        if (f & bit) want.set(`fc ${c.weather} ${type}`, [{ type: 'weather/subscribe_forecast', entity_id: c.weather, forecast_type: type }, (m) => { this._forecast[type] = m.forecast || []; }]);
      }
    }
    for (const [key, un] of this._subs) {
      if (!want.has(key)) { this._subs.delete(key); this._drop(un); }
    }
    for (const [key, [msg, cb]] of want) {
      if (this._subs.has(key)) continue;
      const un = this._hass.connection.subscribeMessage((m) => { cb(m); this._update(); }, msg);
      this._subs.set(key, un);
      un.catch(() => { if (this._subs.get(key) === un) this._subs.delete(key); });
    }
    this._loadEvents();
  }

  _drop(un) { Promise.resolve(un).then((f) => f && f()).catch(() => {}); }

  _unsubscribe() {
    for (const un of this._subs.values()) this._drop(un);
    this._subs.clear();
    this._eventsAt = 0;
  }

  // Calendars are asked for every five minutes, and at once when one changes.
  async _loadEvents() {
    if (!this.showsPrivate()) { this._events = []; this._eventsAt = 0; return; }
    const ids = arr(this._config.calendars).filter((id) => this.usable(id));
    const stamp = ids.map((id) => `${id}${this._hass.states[id].last_updated}`).join();
    const now = Date.now();
    if (!ids.length) { this._events = []; return; }
    if (this._eventsAt && now - this._eventsAt < 5 * 60e3 && stamp === this._eventsStamp) return;
    this._eventsAt = now;
    this._eventsStamp = stamp;
    const q = `start=${encodeURIComponent(new Date(now - 12 * HOUR).toISOString())}&end=${encodeURIComponent(new Date(now + 7 * 24 * HOUR).toISOString())}`;
    const lists = await Promise.all(ids.map((id) => this._hass.callApi('GET', `calendars/${id}?${q}`).catch(() => null)));
    if (!this.showsPrivate()) return;
    if (lists.every((l) => l === null)) { this._eventsAt = now - 4 * 60e3; return; }
    const seen = new Set();
    this._events = lists.flat().filter(Boolean).map((e) => this._event(e)).filter((e) => {
      const key = `${e.title}|${+e.start}|${+e.end}`;
      return !Number.isNaN(+e.start) && !seen.has(key) && seen.add(key);
    }).sort((a, b) => a.start - b.start || b.allDay - a.allDay);
    this._update();
  }

  _event(e) {
    const raw = e.start?.dateTime || e.start?.date || e.start;
    const end = e.end?.dateTime || e.end?.date || e.end;
    const allDay = !String(raw).includes('T');
    // An all-day date means that day at home, so keep it at midday there.
    const at = (v) => (allDay ? new Date(`${v}T12:00:00${this._offset(v)}`) : new Date(v));
    return { title: e.summary || 'Busy', start: at(raw), end: at(end), allDay };
  }

  _offset(day) {
    const name = new Intl.DateTimeFormat('en-US', { timeZone: this.tz, timeZoneName: 'longOffset' })
      .formatToParts(new Date(`${day}T12:00:00Z`)).find((p) => p.type === 'timeZoneName').value;
    return name.replace('GMT', '') || 'Z';
  }

  // What's next: a drive to work if the car package knows one, or else the
  // next thing on the calendar.
  nextUp() {
    const now = Date.now();
    const timed = this._events.filter((e) => !e.allDay && e.start > now);
    const dep = this.usable(this._config.departure);
    const leave = dep ? new Date(dep.state) : null;
    const upcoming = timed.find((e) => e.start - now < 24 * HOUR);
    if (leave && leave > now && leave - now < 24 * HOUR && !(upcoming && upcoming.start < leave)) {
      const trip = timed.find((e) => e.start >= leave && e.start - leave < 3 * HOUR);
      return { leave, event: trip, at: leave };
    }
    return upcoming ? { event: upcoming, at: upcoming.start } : null;
  }

  weatherNow() {
    const w = this.usable(this._config.weather);
    if (!w) return null;
    const t = w.attributes.temperature;
    const today = this._forecast.daily?.[0];
    const wet = (this._forecast.hourly || []).filter((h) => { const d = new Date(h.datetime) - Date.now(); return d > -HOUR && d < 12 * HOUR; })
      .find((h) => WET[h.condition]);
    let note = '';
    if (WET[w.state]) note = `${WET[w.state]} now`;
    else if (wet) note = `${WET[wet.condition]} from ${this.time(new Date(wet.datetime), 'auto')}`;
    return {
      icon: WEATHER[w.state] || WEATHER.cloudy,
      temp: isNum(t) ? `${Math.round(t)}°` : '',
      range: isNum(today?.temperature) && isNum(today?.templow) ? `High ${Math.round(today.temperature)}°, low ${Math.round(today.templow)}°` : '',
      note,
    };
  }

  /* ----- drawing ----- */

  // Redraw only when the picture would change, so a tap never lands on a
  // button that was just replaced.
  _update() {
    if (!this._stage || !this._hass || !this._config) return;
    if (this._typing) return;
    const html = this.view() + (this._toast ? `<div class="toast" role="status">${esc(this._toast)}</div>` : '');
    if (html === this._last) return;
    this._last = html;
    this._stage.innerHTML = html;
    this.drawn?.();
  }

  _second() {
    if (!this._hass) return;
    this._subscribe();
    this._update();
  }

  say(text) {
    this._toast = text;
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => { this._toast = ''; this._update(); }, 4000);
    this._update();
  }

  async call(domain, service, data = {}, target) {
    try {
      await this._hass.callService(domain, service, data, target);
      return true;
    } catch (err) {
      console.warn('Latveria screen:', domain, service, err);
      this.say("That didn't work. Try again.");
      return false;
    }
  }

  open(sheet) { this._sheet = sheet; this._typing = false; this._update(); }

  _find(e) { return e.composedPath().find((n) => n.dataset?.act); }

  _down(e) {
    const el = this._find(e);
    this._held = false;
    clearTimeout(this._holdTimer);
    if (!el) return;
    if (el.dataset.act === 'slide') { this.slide(el, e); return; }
    if (!el.dataset.hold) return;
    const { hold, id } = el.dataset;
    this._holdTimer = setTimeout(() => { this._held = true; this.act(hold, id, el); }, HOLD_MS);
  }

  _click(e) {
    if (this._held) { this._held = false; return; }
    const el = this._find(e);
    if (el && el.dataset.act !== 'slide') this.act(el.dataset.act, el.dataset.id, el);
  }

  _submit() {}

  todoItems(id) { return this._todo[id] || []; }

  tick(id, uid) {
    const item = this.todoItems(id).find((i) => (i.uid || i.summary) === uid);
    if (!item) return;
    const status = item.status === 'completed' ? 'needs_action' : 'completed';
    this._todo[id] = this.todoItems(id).map((i) => (i === item ? { ...i, status } : i)); // at once; the list confirms it
    this._update();
    this.call('todo', 'update_item', { item: uid, status }, { entity_id: id });
  }
}

/* ---------- kitchen ---------- */

const PRESETS = [
  { name: 'Cooking', pct: 100, kelvin: 4000 },
  { name: 'Evening', pct: 45, kelvin: 2700 },
  { name: 'Night', pct: 15, kelvin: 2200 },
];

class KitchenScreen extends LatveriaScreen {
  get w() { return 1180; }
  get h() { return 820; }
  get css() {
    return `
h2{font-size:19px;line-height:24px;font-weight:600;color:${C.muted}}
.card{position:absolute;border-radius:26px;background:${C.panel}}
.pill{border-radius:16px;background:${C.line};font-weight:600;text-align:center}
.tile{position:relative;display:block;width:300px;height:82px;border-radius:18px;background:${C.panel};overflow:hidden}
.tile.on{background:#2A2013}
.tile>.fill{position:absolute;left:0;top:0;bottom:0;background:#4A3718}
.tile>.in{position:relative;display:flex;align-items:center;gap:16px;height:82px;padding:0 20px}
.tile .n{font-size:21px;line-height:26px;font-weight:600}
.tile .v{font-size:17px;line-height:22px;color:${C.muted}}
.tile.on .v{color:#F0D3A4}
.bar{border-radius:5px;background:${C.line};overflow:hidden}
.bar>div{height:100%;border-radius:5px;background:${C.blue}}
.round{width:64px;height:64px;border-radius:32px;flex:none;display:flex;align-items:center;justify-content:center;background:${C.line}}
.sheet{position:absolute;left:250px;top:130px;width:680px;padding:38px 42px;border-radius:34px;background:#15191E}
.big{height:76px;border-radius:20px;background:${C.line};font-size:23px;line-height:76px;font-weight:600;text-align:center;flex:1}
input{width:100%;height:80px;padding:0 26px;border:0;border-radius:20px;background:${C.line};color:${C.text};font:600 28px ${FONT};-webkit-user-select:text;user-select:text}
`;
  }

  /* what the config points at */

  areaOf(id) {
    const e = this._hass.entities?.[id];
    return e?.area_id || (e?.device_id && this._hass.devices?.[e.device_id]?.area_id);
  }

  // A tile is one light, a list of lights, or every light in an area.
  lightsOf(tile) {
    let ids = arr(tile.entity);
    if (tile.area) {
      const skip = arr(tile.exclude);
      ids = Object.keys(this._hass.states).filter((id) => id.startsWith('light.') && this.areaOf(id) === tile.area && !skip.includes(id));
    }
    return ids.filter((id) => id.startsWith('light.') && this.usable(id));
  }

  light(tile) {
    const ids = this.lightsOf(tile);
    const on = ids.map((id) => this._hass.states[id]).filter((s) => s.state === 'on');
    const bright = on.map((s) => s.attributes.brightness).filter(isNum);
    const pct = on.length ? (bright.length ? Math.max(1, Math.round(Math.max(...bright) / 2.55)) : 100) : 0;
    return { ids, on: on.length > 0, pct, kelvin: on[0]?.attributes.color_temp_kelvin };
  }

  tiles() { return arr(this._config.lights).map((t) => ({ ...t, ...this.light(t) })); }

  timers() {
    const s = this._hass.states[this._config.satellite];
    const now = Date.now() / 1000;
    return arr(s?.attributes.active_timers).map((t) => {
      const left = Math.max(0, t.is_active === false ? t.total_seconds : t.total_seconds - (now - t.started_at));
      const whole = (t.start_hours || 0) * 3600 + (t.start_minutes || 0) * 60 + (t.start_seconds || 0) || t.total_seconds;
      const n = String(t.name || '');
      return { id: t.id, name: n ? n[0].toUpperCase() + n.slice(1) : 'Timer', left, pct: clamp((left / whole) * 100, 0, 100), paused: t.is_active === false, match: { name: n, start_hours: t.start_hours, start_minutes: t.start_minutes, start_seconds: t.start_seconds } };
    }).sort((a, b) => a.left - b.left);
  }

  clock(sec) {
    const s = Math.ceil(sec);
    const [h, m, x] = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60];
    return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(x).padStart(2, '0')}`;
  }

  car() {
    const c = this._config.car || {};
    const battery = this.usable(c.battery);
    if (!battery) return null;
    const climateId = c.climate || this._hass.states[c.entities]?.attributes.climate;
    const inside = this.usable(climateId)?.attributes.current_temperature;
    const script = this.usable(c.warm_up);
    return { text: `${Math.round(battery.state)}%${isNum(inside) ? `, ${Math.round(inside)}° inside` : ''}`, script: script?.entity_id };
  }

  player() {
    const all = arr(this._config.players).map((id) => this.usable(id)).filter(Boolean);
    return all.find((s) => s.state === 'playing') || all.find((s) => s.state === 'paused');
  }

  night() { return this._hass.states[this._config.sleep_mode]?.state === 'on' && !(this._awake > Date.now()); }

  /* drawing */

  view() {
    if (this.night()) {
      return `<button class="abs" data-act="wake" aria-label="Wake the screen" style="left:0;top:0;width:1180px;height:820px;text-align:center">
<span class="abs num" style="left:0;width:1180px;top:252px;font-size:250px;line-height:250px;letter-spacing:-8px;color:#0E5C80">${esc(this.time(new Date(), 'clock'))}</span>
<span class="abs" style="left:0;width:1180px;top:522px;font-size:36px;line-height:46px;color:#0A4560">${esc(this.longDate())}</span></button>`;
    }
    return this.header() + this.timerCard() + this.listCard() + this.homeColumn() + this.footer() + this.sheet();
  }

  header() {
    const w = this.weatherNow();
    const n = this.nextUp();
    let line = '';
    if (n?.leave) line = `${n.event ? `${n.event.title} at ${this.time(n.event.start, 'auto')}. ` : ''}Leave by ${this.time(n.leave, 'clock')}.`;
    else if (n) line = `${n.event.title} at ${this.time(n.event.start, 'auto')}${this.dayKey(n.event.start) === this.dayKey(new Date()) ? '' : ' tomorrow'}`;
    return `<header class="abs row" style="left:36px;top:26px;width:1108px;height:132px;justify-content:space-between">
<div class="row" style="gap:30px;min-width:0"><h1 class="num" style="font-size:116px;line-height:124px;font-weight:600;letter-spacing:-4px">${esc(this.time(new Date(), 'clock'))}</h1>
<div style="white-space:nowrap;min-width:0"><div style="font-size:26px;line-height:34px;font-weight:600">${esc(this.longDate())}</div><div class="cut muted" style="font-size:22px;line-height:32px;max-width:480px">${esc(line)}</div></div></div>
${w ? `<div class="row" style="gap:18px;flex:none">${icon(w.icon, 58, C.silver, 1.5)}<div style="white-space:nowrap;width:178px"><div style="font-size:46px;line-height:50px;font-weight:600">${esc(w.temp)}</div><div class="muted" style="font-size:19px;line-height:26px">${esc(w.range)}</div></div></div>` : ''}
</header>`;
  }

  timerCard() {
    const ts = this.timers();
    const ready = this.usable(this._config.satellite);
    const bar = (t, h) => `<div class="bar" style="height:${h}px"><div style="width:${t.pct.toFixed(1)}%"></div></div>`;
    const attrs = (t) => `data-act="pause" data-hold="cancel" data-id="${esc(t.id)}" aria-label="${esc(t.name)} timer. Tap to ${t.paused ? 'resume' : 'pause'}, hold to cancel"`;
    let body;
    if (!ts.length) {
      body = `<div class="abs muted" style="left:26px;right:26px;top:150px;text-align:center;font-size:24px;line-height:34px">${ready ? 'No timers running' : 'Timers start working once Jarvis<br>is set up on this iPad'}</div>`;
    } else {
      const [a, b, ...more] = ts;
      body = `<div style="height:16px"></div>
<button ${attrs(a)} style="display:block;width:100%;height:152px"><div class="row" style="justify-content:space-between"><span class="cut" style="font-size:26px;line-height:32px;font-weight:600">${esc(a.name)}</span>${icon(a.paused ? P.play : P.pause, 30, C.muted)}</div><div class="num" style="font-size:92px;line-height:100px;font-weight:600;letter-spacing:-2px;${a.paused ? `color:${C.muted}` : ''}">${this.clock(a.left)}</div>${bar(a, 10)}</button>
${b ? `<div style="height:26px"></div><button ${attrs(b)} style="display:block;width:100%;height:54px"><div class="row" style="justify-content:space-between;gap:16px"><span class="cut" style="font-size:22px;font-weight:500;color:${C.silver}">${esc(b.name)}${b.paused ? ', paused' : ''}</span><span class="num" style="font-size:32px;line-height:40px;font-weight:600">${this.clock(b.left)}</span></div><div style="height:6px"></div>${bar(b, 6)}</button>` : ''}
${more.length ? `<div class="muted" style="margin-top:12px;font-size:18px;line-height:24px">${more.length} more running</div>` : ''}`;
    }
    const chips = arr(this._config.minutes || [1, 5, 10, 15, 30]).slice(0, 5)
      .map((n) => `<button class="pill" data-act="minutes" data-id="${Number(n)}" aria-label="Start a ${Number(n)} minute timer" style="flex:1;height:60px;font-size:22px;line-height:60px">${Number(n)}</button>`).join('');
    return `<section class="card" aria-label="Timers" style="left:36px;top:178px;width:452px;height:474px;padding:22px 26px"><h2>Timers</h2>${body}
${ready ? `<div class="abs" style="left:26px;right:26px;bottom:24px"><div class="muted" style="font-size:18px;line-height:24px;margin-bottom:10px">Minutes</div><div style="display:flex;gap:10px">${chips}</div></div>` : ''}</section>`;
  }

  listCard() {
    const id = this._config.list;
    const has = this.usable(id);
    const items = this.todoItems(id);
    const open = items.filter((i) => i.status !== 'completed');
    const rows = [...open, ...items.filter((i) => i.status === 'completed')].slice(0, 6);
    const extra = open.length - 6;
    const line = (i) => {
      const done = i.status === 'completed';
      return `<button class="row" data-act="tick" data-id="${esc(i.uid || i.summary)}" role="checkbox" aria-checked="${done}" style="gap:16px;height:50px;width:100%;font-size:22px;font-weight:500"><span class="box ${done ? 'on' : ''}" style="width:28px;height:28px;border-radius:8px">${done ? icon(P.check, 24, '#001018', 3) : ''}</span><span class="cut ${done ? 'done' : ''}">${esc(i.summary)}</span></button>`;
    };
    const empty = has ? 'Nothing on the list' : 'Add a shopping list in Home Assistant to see it here';
    return `<section class="card" aria-label="Shopping list" style="left:508px;top:178px;width:316px;height:474px;padding:22px 26px"><div class="row" style="justify-content:space-between"><h2>Shopping list</h2>${extra > 0 ? `<span class="muted" style="font-size:18px;line-height:24px">${extra} more</span>` : ''}</div>
${rows.length ? `<div style="margin-top:12px">${rows.map(line).join('')}</div>` : `<div class="muted" style="margin-top:104px;text-align:center;font-size:22px;line-height:32px">${empty}</div>`}
${has ? `<button class="pill abs mid" data-act="add" style="left:26px;bottom:24px;width:264px;height:60px;gap:10px;font-size:21px">${icon(P.plus, 24)}Add</button>` : ''}</section>`;
  }

  homeColumn() {
    const out = this.tiles().map((t, i) => ({ t, i })).filter(({ t }) => t.ids.length).slice(0, 3).map(({ t, i }) =>
      `<button class="tile ${t.on ? 'on' : ''}" data-act="toggle" data-hold="light" data-id="${i}" aria-pressed="${t.on}" aria-label="${esc(t.name)} light. Tap to turn ${t.on ? 'off' : 'on'}, hold for brightness">${t.on ? `<div class="fill" style="width:${t.pct}%"></div>` : ''}<div class="in">${icon(P.bulb, 30, t.on ? C.warm : C.muted)}<div style="min-width:0"><div class="n cut">${esc(t.name)}</div><div class="v">${t.on ? `${t.pct}%` : 'Off'}</div></div></div></button>`);
    if (!out.length) out.push('<div class="muted mid" style="height:180px;padding:0 20px;font-size:20px;line-height:30px;text-align:center">Lights show up here once they’re paired</div>');
    const car = this.car();
    if (car) {
      const inner = `<div class="in">${icon(P.car, 30, C.muted)}<div><div class="n">Car</div><div class="v">${esc(car.text)}</div></div></div>`;
      out.push(car.script ? `<button class="tile" data-act="car" aria-label="Warm up the car">${inner}</button>` : `<div class="tile">${inner}</div>`);
    }
    if (this.usable(this._config.goodnight)) out.push(`<button class="tile" data-act="goodnight"><div class="in" style="font-size:21px;font-weight:600">${icon(P.moon, 30, C.muted)}Goodnight</div></button>`);
    return `<section aria-label="Home" class="abs" style="left:844px;top:178px;width:300px;height:474px;display:flex;flex-direction:column;gap:16px">${out.join('')}</section>`;
  }

  footer() {
    const p = this.player();
    const f = p?.attributes.supported_features || 0;
    const mic = this.usable(this._config.microphone);   // the satellite's mute switch: on = muted
    const off = mic?.state === 'on';
    const pic = p?.attributes.entity_picture;
    const art = pic ? `<img src="${esc(this._hass.hassUrl ? this._hass.hassUrl(pic) : pic)}" alt="" style="width:72px;height:72px;object-fit:cover;display:block">` : '';
    const where = p ? `${p.state === 'playing' ? 'Playing' : 'Paused'} on ${p.attributes.friendly_name || 'a speaker'}` : '';
    const music = p
      ? `<div aria-hidden="true" style="width:72px;height:72px;flex:none;border-radius:14px;background:#1D3A57;overflow:hidden">${art}</div>
<div style="flex:1;min-width:0"><div class="cut" style="font-size:23px;line-height:30px;font-weight:600">${esc(p.attributes.media_title || p.attributes.app_name || 'Music')}</div><div class="cut muted" style="font-size:18px;line-height:26px">${esc(p.attributes.media_artist ? `${p.attributes.media_artist}. ${where}` : where)}</div></div>
<button class="round" data-act="play" data-id="${esc(p.entity_id)}" aria-label="${p.state === 'playing' ? 'Pause' : 'Play'}" style="background:${C.text}">${icon(p.state === 'playing' ? P.pause : P.play, 30, '#000', 2.6)}</button>
${f & 32 ? `<button class="round" data-act="next" data-id="${esc(p.entity_id)}" aria-label="Next song">${icon(P.next, 28)}</button>` : ''}`
      : '<div class="muted" style="flex:1;font-size:22px">Nothing playing</div>';
    const ask = this.usable(this._config.satellite)
      ? `<button class="abs row" data-act="ask" ${off ? 'data-off="1"' : ''} style="left:808px;top:0;width:300px;height:116px;padding:0 24px;border-radius:26px;background:${C.deep};gap:16px">${orb(78)}<span style="font-size:25px;line-height:30px;font-weight:600">Ask Jarvis</span></button>` : '';
    return `<footer class="abs" style="left:36px;top:672px;width:1108px;height:116px"><section class="card row" aria-label="Now playing" style="left:0;top:0;width:${ask ? 788 : 1108}px;height:116px;padding:0 26px;gap:20px">${music}
${mic ? `<button class="round" data-act="mic" aria-pressed="${off}" aria-label="${off ? 'Turn the microphone on' : 'Turn the microphone off'}" style="margin-left:20px;${off ? `background:${C.amber}` : ''}">${icon(off ? P.micOff : P.mic, 28, off ? '#201400' : C.text)}</button>` : ''}</section>${ask}</footer>`;
  }

  sheet() {
    const s = this._sheet;
    if (!s) return '';
    const veil = '<button class="veil" data-act="close" aria-label="Close"></button>';
    if (s.type === 'light') {
      const t = this.tiles()[s.i];
      if (!t?.ids.length) return '';
      const pct = this._drag ?? t.pct;
      const tone = t.kelvin ? (t.kelvin >= 3500 ? 'bright white' : t.kelvin >= 2500 ? 'warm white' : 'candle warm') : '';
      const shown = pct ? `${pct}%${tone ? `, ${tone}` : ''}` : 'Off';
      const match = (p) => t.on && Math.abs(t.pct - p.pct) < 3 && (!t.kelvin || Math.abs(t.kelvin - p.kelvin) < 250);
      const b = (name, id, on) => `<button class="big" data-act="preset" data-id="${id}" style="flex:none;width:196px;${on ? `background:${C.warm};color:#201400` : ''}">${name}</button>`;
      return `${veil}<div class="sheet" role="dialog" aria-label="${esc(t.name)} light" style="height:560px">
<div class="row" style="justify-content:space-between;align-items:flex-start"><div style="min-width:0"><h1 class="cut" style="font-size:36px;line-height:44px;font-weight:600">${esc(t.name)}</h1><div class="cut muted" style="font-size:22px;line-height:30px">${shown}</div></div><button data-act="close" style="flex:none;width:112px;height:56px;text-align:center;border-radius:28px;background:${C.line};font-size:21px;line-height:56px;font-weight:600">Done</button></div>
<div class="abs" data-act="slide" role="slider" aria-label="Brightness" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" style="left:42px;top:150px;width:330px;height:368px;border-radius:34px;background:${C.line};overflow:hidden;touch-action:none;cursor:pointer"><div class="abs" style="left:0;bottom:0;width:330px;height:${(pct / 100) * 368}px;background:${C.warm}"></div><div class="abs num" style="left:32px;bottom:26px;font-size:50px;line-height:56px;font-weight:600;color:${pct > 22 ? '#201400' : C.text}">${pct}%</div></div>
<div class="abs" style="right:42px;top:150px;width:196px;display:flex;flex-direction:column;gap:21.33px">${PRESETS.map((p, i) => b(p.name, i, match(p))).join('')}${b('Off', 'off', false)}</div></div>`;
    }
    if (s.type === 'add') {
      return `${veil}<form class="sheet" role="dialog" aria-label="Add to the shopping list" style="top:60px"><h1 style="font-size:32px;line-height:42px;font-weight:600;margin-bottom:22px">Add to the shopping list</h1><input name="item" autocomplete="off" enterkeyhint="done" maxlength="120" aria-label="Item"><div style="display:flex;gap:20px;margin-top:24px"><button type="button" class="big" data-act="close">Cancel</button><button class="big" style="background:${C.blue};color:#001018">Add</button></div></form>`;
    }
    if (s.type === 'car') {
      return `${veil}<div class="sheet" role="dialog" aria-label="Warm up the car" style="top:230px"><h1 style="font-size:36px;line-height:46px;font-weight:600">Warm up the car?</h1><p class="muted" style="margin:12px 0 30px;font-size:23px;line-height:33px">The heat runs on the car’s own battery and turns itself off if you don’t leave.</p><div style="display:flex;gap:20px"><button class="big" data-act="close">Not now</button><button class="big" data-act="warm" style="background:${C.warm};color:#201400">Warm it up</button></div></div>`;
    }
    return '';
  }

  drawn() {
    if (this._sheet?.type === 'add') { this._typing = true; this._stage.querySelector('input')?.focus(); }
  }

  /* taps */

  setLight(ids, pct, kelvin) {
    if (!pct) return this.call('light', 'turn_off', {}, { entity_id: ids });
    if (!kelvin) return this.call('light', 'turn_on', { brightness_pct: pct }, { entity_id: ids });
    // Only lights that can change their white get a colour temperature.
    const tint = ids.filter((id) => arr(this._hass.states[id].attributes.supported_color_modes).some((m) => !['onoff', 'brightness', 'white'].includes(m)));
    const plain = ids.filter((id) => !tint.includes(id));
    return Promise.all([
      tint.length && this.call('light', 'turn_on', { brightness_pct: pct, color_temp_kelvin: kelvin }, { entity_id: tint }),
      plain.length && this.call('light', 'turn_on', { brightness_pct: pct }, { entity_id: plain }),
    ]);
  }

  slide(el, e) {
    const ids = this.tiles()[this._sheet.i].ids;
    const box = el.getBoundingClientRect();
    const read = (ev) => { this._drag = clamp(Math.round((1 - (ev.clientY - box.top) / (box.height || 1)) * 100), 0, 100); this._update(); };
    const end = (ev) => {
      window.removeEventListener('pointermove', read);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      const pct = this._drag;
      if (ev.type === 'pointerup' && pct != null) this.setLight(ids, pct);
      setTimeout(() => { this._drag = undefined; this._update(); }, 800);   // until the light answers
    };
    window.addEventListener('pointermove', read);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    read(e);
  }

  // Two timers with one name couldn't be told apart, so the second gets a 2.
  timerName(minutes) {
    const base = `${minutes} minute${minutes === '1' ? '' : 's'}`;
    const taken = this.timers().map((t) => t.name);
    let name = base;
    for (let n = 2; taken.includes(name); n += 1) name = `${base}, ${n}`;
    return name;
  }

  // Voice Satellite changes a timer by its id. Release 2026.9.13 can't do that
  // on Home Assistant 2026.12, which renamed what it calls, so ask Home
  // Assistant itself then, the way a spoken "pause the pasta timer" does.
  async timer(t, command, extra, intent) {
    const sat = this._config.satellite;
    try {
      await this._hass.connection.sendMessagePromise({ type: `voice_satellite/${command}`, entity_id: sat, timer_id: t.id, ...extra });
      return;
    } catch (err) { /* the second way, below */ }
    try {
      const data = Object.fromEntries(Object.entries(t.match).filter(([, v]) => v));
      const r = await this._hass.callApi('POST', 'intent/handle', { name: intent, data, device_id: this._hass.entities?.[sat]?.device_id });
      if (r?.response_type === 'error') throw r;
    } catch (err) {
      console.warn('Latveria screen:', command, err);
      this.say("That didn't work. Try asking Jarvis.");
    }
  }

  _submit(form) {
    const item = form.querySelector('input').value.trim();
    this.open(null);
    if (item) this.call('todo', 'add_item', { item }, { entity_id: this._config.list });
  }

  act(name, id) {
    const c = this._config;
    const sat = c.satellite;
    if (this.night() || name === 'wake') { this._awake = Date.now() + 60e3; this._update(); return; }
    if (this._awake) this._awake = Date.now() + 60e3;
    switch (name) {
      case 'minutes': this.call('voice_satellite', 'start_timer', { name: this.timerName(id), hours: Math.floor(id / 60), minutes: id % 60 }, { entity_id: sat }); break;
      case 'pause': { const t = this.timers().find((x) => x.id === id); if (t) this.timer(t, 'pause_timer', { paused: !t.paused }, t.paused ? 'HassUnpauseTimer' : 'HassPauseTimer'); break; }
      case 'cancel': { const t = this.timers().find((x) => x.id === id); if (t) this.timer(t, 'cancel_timer', {}, 'HassCancelTimer'); break; }
      case 'tick': this.tick(c.list, id); break;
      case 'add': this.open({ type: 'add' }); break;
      case 'toggle': { const t = this.tiles()[id]; this.call('light', t.on ? 'turn_off' : 'turn_on', {}, { entity_id: t.ids }); break; }
      case 'light': this.open({ type: 'light', i: Number(id) }); break;
      case 'preset': { const { ids } = this.tiles()[this._sheet.i]; const p = PRESETS[id]; this.setLight(ids, p?.pct || 0, p?.kelvin); break; }
      case 'car': this.open({ type: 'car' }); break;
      case 'warm': { const s = this.car()?.script; this.open(null); if (s) this.call('script', 'turn_on', { variables: { force: true } }, { entity_id: s }).then((ok) => ok && this.say('Asked the car to warm up')); break; }
      case 'goodnight': this._awake = 0; this.call('script', 'turn_on', {}, { entity_id: c.goodnight }); break;
      case 'play': this.call('media_player', 'media_play_pause', {}, { entity_id: id }); break;
      case 'next': this.call('media_player', 'media_next_track', {}, { entity_id: id }); break;
      case 'mic': this.call('switch', 'toggle', {}, { entity_id: c.microphone }); break;
      case 'ask':
        if (this.usable(c.microphone)?.state === 'on') this.say('The microphone is off. Tap it to turn it on.');
        else this.call('voice_satellite', 'wake', {}, { entity_id: sat });
        break;
      case 'close': this.open(null); break;
      default:
    }
  }
}

/* ---------- door ---------- */

class DoorScreen extends LatveriaScreen {
  get w() { return 800; }
  get h() { return 1340; }
  get css() {
    return `
h2{font-size:28px;line-height:36px;font-weight:600;color:${C.muted}}
.panel{position:absolute;left:44px;width:712px;border-radius:32px;background:${C.panel};padding:24px 36px}
.foot{position:absolute;top:1202px;height:96px;border-radius:28px;background:${C.panel};gap:18px;font-size:32px;line-height:40px;font-weight:600}
.day{display:grid;grid-template-columns:190px minmax(0,1fr) auto;align-items:center;column-gap:16px;height:70px;border-top:2px solid ${C.line};font-size:32px;line-height:40px}
.keys{display:flex;flex-wrap:wrap;gap:24px}
.key{width:170px;height:132px;border-radius:32px;background:${C.panel};font-size:52px;line-height:132px;font-weight:600;text-align:center}
.key svg{margin:0 auto}
.dot{width:26px;height:26px;border-radius:13px;border:3px solid ${C.muted}}
.dot.on{background:${C.blue};border-color:${C.blue}}
`;
  }

  // Visitors' view unless Home Assistant plainly says otherwise, so a restart
  // or a missing helper never puts the schedule on show.
  showsPrivate() { return this._hass.states[this._config.private]?.state === 'off'; }

  _subscribe() {
    if (!this.showsPrivate()) { this._todo = {}; this._events = []; }
    super._subscribe();
  }

  view() {
    if (this._pin != null && !this.showsPrivate()) return this.pinPad();
    if (this.showsPrivate()) { this._pin = null; clearTimeout(this._pinTimer); }
    return this.showsPrivate() ? this.full() : this.visitors();
  }

  visitors() {
    const w = this.weatherNow();
    const mid = (top, size, line, extra, html) => `<div class="abs" style="left:0;width:800px;top:${top}px;text-align:center;font-size:${size}px;line-height:${line}px;${extra}">${html}</div>`;
    return `${mid(330, 250, 250, 'font-weight:600;letter-spacing:-9px;font-variant-numeric:tabular-nums', esc(this.time(new Date(), 'clock')))}
${mid(604, 42, 54, `color:${C.muted}`, esc(this.longDate()))}
${w ? `<div class="abs mid" style="left:0;width:800px;top:730px;gap:24px">${icon(w.icon, 92, C.silver, 1.3)}<span style="font-size:76px;line-height:84px;font-weight:600">${esc(w.temp)}</span></div>${mid(836, 36, 46, `color:${C.muted}`, esc(w.note || w.range))}` : ''}
<button class="foot mid" data-act="show" style="left:280px;width:240px">${icon(P.eye, 40)}Show</button>`;
  }

  pinPad() {
    const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button class="key" data-act="digit" data-id="${n}">${n}</button>`);
    keys.push('<span style="width:170px"></span>', '<button class="key" data-act="digit" data-id="0">0</button>', `<button class="key" data-act="rub" aria-label="Delete">${icon(P.back, 56, C.text, 1.6)}</button>`);
    const dots = Array.from({ length: Math.max(4, this._pin.length) }, (_, i) => `<span class="dot ${i < this._pin.length ? 'on' : ''}"></span>`).join('');
    return `<div class="abs" style="left:0;width:800px;top:200px;text-align:center;font-size:44px;line-height:56px;font-weight:600">${esc(this._pinSays || 'Enter the PIN')}</div>
<div class="abs mid" style="left:0;width:800px;top:310px;height:30px;gap:26px">${dots}</div>
<div class="abs keys" style="left:120px;top:430px;width:560px">${keys.join('')}</div>
<button class="foot mid" data-act="unpin" style="left:120px;width:268px">Cancel</button><button class="foot mid" data-act="enter" style="left:412px;width:268px;background:${C.deep}">Show</button>`;
  }

  full() {
    const w = this.weatherNow();
    const next = this.nextUp();
    return `<header class="abs" style="left:44px;top:34px;width:712px;height:190px"><h1 class="num" style="font-size:132px;line-height:136px;font-weight:600;letter-spacing:-5px">${esc(this.time(new Date(), 'clock'))}</h1>
<div class="abs muted" style="left:2px;top:140px;font-size:32px;line-height:42px;white-space:nowrap">${esc(this.longDate())}</div>
${w ? `<div class="abs row" style="right:0;top:26px;gap:18px">${icon(w.icon, 76, C.silver, 1.4)}<span style="font-size:60px;line-height:64px;font-weight:600">${esc(w.temp)}</span></div><div class="abs muted" style="right:0;top:140px;font-size:${(w.note || w.range).length > 16 ? 26 : 32}px;line-height:42px;white-space:nowrap">${esc(w.note || w.range)}</div>` : ''}</header>
${this.nextCard(next)}${this.reminders()}${this.coming(next)}${this.carLine()}
<button class="foot mid" data-act="hide" style="left:44px;width:712px">${icon(P.eyeOff, 40)}Hide for visitors</button>`;
  }

  span(e) { return `${this.time(e.start, 'auto')} to ${this.time(e.end, 'auto')}`; }

  away(d) {
    const m = Math.max(0, Math.ceil((d - Date.now()) / 60e3));
    if (m < 1) return 'Now';
    if (m < 60) return `${m} minute${m === 1 ? '' : 's'} from now`;
    const h = Math.floor(m / 60);
    return `${h} hour${h === 1 ? '' : 's'}${m % 60 ? ` ${m % 60} min` : ''} from now`;
  }

  nextCard(n) {
    let top = 'Next up'; let big = 'Nothing else today'; let small = ''; let color = C.text; let bg = C.panel;
    if (n) {
      const soon = n.leave && n.leave - Date.now() <= 10 * 60e3;
      color = soon ? C.amber : C.blue;
      bg = soon ? '#2A2013' : C.deep;
      if (n.leave) {
        top = n.event ? `${n.event.title}, ${this.span(n.event)}` : 'Work';
        big = `Leave by ${this.time(n.leave, 'clock')}`;
      } else {
        top = this.dayKey(n.event.start) === this.dayKey(new Date()) ? this.span(n.event) : `Tomorrow, ${this.span(n.event)}`;
        big = n.event.title;
      }
      small = this.away(n.at);
    }
    const size = clamp(Math.floor(640 / (big.length * 0.56)), 44, 84);
    return `<section class="panel" aria-label="Next up" style="top:256px;height:226px;padding:26px 36px;background:${bg}"><div class="cut" style="font-size:32px;line-height:40px;color:${C.silver}">${esc(top)}</div><div class="cut" style="font-size:${size}px;line-height:94px;font-weight:600;letter-spacing:-1.5px;color:${color}">${esc(big)}</div><div style="font-size:30px;line-height:40px;color:${C.silver}">${esc(small)}</div></section>`;
  }

  reminders() {
    const id = this._config.list;
    const items = this.todoItems(id);
    const open = items.filter((i) => i.status !== 'completed');
    const rows = [...open, ...items.filter((i) => i.status === 'completed')].slice(0, 3);
    const line = (i) => {
      const done = i.status === 'completed';
      return `<button class="row" data-act="tick" data-id="${esc(i.uid || i.summary)}" role="checkbox" aria-checked="${done}" style="gap:24px;width:100%;height:78px;font-size:36px;line-height:44px;font-weight:500"><span class="box ${done ? 'on' : ''}" style="width:42px;height:42px;border-radius:12px;border-width:3px">${done ? icon(P.check, 36, '#001018', 3) : ''}</span><span class="cut ${done ? 'done' : ''}">${esc(i.summary)}</span></button>`;
    };
    const empty = this.usable(id) ? 'Nothing to remember' : 'Add a Reminders list in Home Assistant';
    return `<section class="panel" aria-label="Before you go" style="top:506px;height:316px"><div class="row" style="justify-content:space-between"><h2>Before you go</h2>${open.length > 3 ? `<span class="muted" style="font-size:28px;line-height:36px">${open.length - 3} more</span>` : ''}</div><div style="height:6px"></div>${rows.length ? rows.map(line).join('') : `<div class="muted" style="margin-top:74px;text-align:center;font-size:32px">${empty}</div>`}</section>`;
  }

  coming(next) {
    const today = this.dayKey(new Date());
    const rows = this._events.filter((e) => e !== next?.event && (e.allDay ? this.dayKey(e.start) >= today : e.start > Date.now())).slice(0, 3)
      .map((e) => `<div class="day"><span class="muted">${esc(this.dayName(e.start))}</span><span class="cut" style="font-weight:600">${esc(e.title)}</span><span style="color:${C.silver};white-space:nowrap">${e.allDay ? '' : esc(this.span(e))}</span></div>`);
    return `<section class="abs" aria-label="Coming up" style="left:80px;top:846px;width:640px;height:256px"><h2>Coming up</h2><div style="height:10px"></div>${rows.join('') || '<div class="day"><span class="muted" style="grid-column:1/-1">Nothing this week</span></div>'}</section>`;
  }

  carLine() {
    const b = this.usable(this._config.car);
    if (!b) return '';
    const pct = clamp(Math.round(b.state), 0, 100);
    return `<section class="abs row" aria-label="Car, ${pct} percent" style="left:80px;top:1128px;width:640px;height:46px;gap:22px;font-size:32px;line-height:40px">${icon(P.car, 42, C.muted)}<span style="font-weight:600;width:74px">Car</span><span style="flex:1;height:12px;border-radius:6px;background:${C.line};display:block"><span style="display:block;width:${pct}%;height:12px;border-radius:6px;background:${pct < 30 ? C.amber : C.silver}"></span></span><span style="font-weight:600">${pct}%</span></section>`;
  }

  async unlock() {
    const pin = this._pin || '';
    clearTimeout(this._pinTimer);
    if (!await this.call('script', 'turn_on', { variables: { pin } }, { entity_id: this._config.show })) return;
    // Home Assistant checks the PIN. If the screen is still hidden, it was wrong.
    this._pinTimer = setTimeout(() => {
      if (this.showsPrivate()) return;
      this._pin = '';
      this._pinSays = 'That PIN didn’t work';
      this._update();
    }, 1500);
  }

  act(name, id) {
    clearTimeout(this._pinIdle);
    switch (name) {
      case 'hide': clearTimeout(this._pinTimer); this.call('script', 'turn_on', {}, { entity_id: this._config.hide }); break;
      case 'show':
        this._pinSays = '';
        if (this._hass.states[this._config.private]?.attributes.pin_set === false) this.unlock();
        else this._pin = '';
        break;
      case 'digit': if (this._pin.length < 8) this._pin += id; break;
      case 'rub': this._pin = this._pin.slice(0, -1); break;
      case 'unpin': clearTimeout(this._pinTimer); this._pin = null; break;
      case 'enter': this.unlock(); break;
      case 'tick': this.tick(this._config.list, id); break;
      default:
    }
    if (this._pin != null) this._pinIdle = setTimeout(() => { this._pin = null; this._update(); }, 30e3);
    this._update();
  }
}

for (const [tag, cls, name] of [
  ['latveria-kitchen-screen', KitchenScreen, 'Latveria kitchen screen'],
  ['latveria-door-screen', DoorScreen, 'Latveria door screen'],
]) {
  if (!customElements.get(tag)) customElements.define(tag, cls);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: tag, name, description: 'Full-screen display for one tablet' });
}
