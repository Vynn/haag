# Development

Håg has no build step. The plugin is plain JavaScript, CSS and HTML in `dist/`, readable and editable as published.

## Layout

| Folder | Contents | Installed? |
|---|---|---|
| `dist/` | The plugin: `haag.js`, parts of the core in `core/`, its glances and assets | Yes |
| `design/` | Design studies | No |
| `tools/` | Local development tools | No |
| `docs/` | Documentation | No |

## Local test page

The test page shows Håg live against your Home Assistant, outside Home Assistant itself.

1. Start the local server (Python 3, standard library only):

   ```sh
   python3 tools/dev-server.py
   ```

2. Open `http://127.0.0.1:8117/tools/`.
3. Enter your Home Assistant URL and a long-lived access token, and connect.

The URL and token are stored only in that browser, and **Forget** removes them. The server listens on this machine only and never caches, so a reload shows the latest code.

The test page can preview square, portrait and landscape shapes, show a sample alert, pick a weather condition, pick sample weather alerts in each supported source's shape, and try settings as JSON. The weather and alert picks apply on the test page only. Håg's version shows small at the bottom center, for testing.

It also loads the Test glance (`tools/glances/test/`), a stand-in second glance that isn't shipped. Turned on, it asks for the screen for 5 seconds, then lets go for 25.

## File tags

Home Assistant tells browsers to keep each of Håg's files for a month under an unchanged address. The installer gives `haag.js` a new tag (`?v=…`) with every update, and files loaded with that tag are all fetched again each time.

Some files change rarely, so they have a tag of their own, written where they're loaded:

```js
import { tint } from './core/colors.js?v=1';
new URL('./assets/open-sans.ttf?v=1', import.meta.url);
```

An update then fetches them again only when their tag changes. Today these are the typeface and two parts of the core in `dist/core/`: the people and calendar colors, and the weather alert sources.

- **When a tagged file changes, raise its number** in the line that loads it. Never reuse an old one. Otherwise displays keep the old file for up to a month.
- **The check:** `python3 tools/tags.py` compares every tagged file with `tools/tags.json` and fails when a file changed and its tag didn't. Run it before every commit, with the readings check. After raising a tag or adding a file, `python3 tools/tags.py --update` records it.
- **A part of the core in a file of its own imports nothing.** The core hands it what it needs, as arguments. A tagged file that loaded another would have to repeat its exact address, and a change in one would change both.
- **A part moves out of `haag.js` once it has settled,** so its tag rarely changes.

## Readings check

The readings check runs Håg on a stand-in Home Assistant kept in the page: a small house, one machine for each appliance integration and one printer for each printer integration. It steps their states through a few cycles and compares what Håg shows, raises and keeps after each step with `tools/readings.json`.

A second stand-in, with made-up zones, people and trackers, does the same for Kurragömma: where each hand points, the sections on the face, and whether it asks for the screen. Last, dashboards with another default glance check whose turns there are, and which glance comes first when the default is slow or fails to load.

1. Start the local server, as above.
2. Open `http://127.0.0.1:8117/tools/readings.html`. After about 50 seconds it says whether every reading matches, and lists those that don't. Keep its tab in front until then: a tab in the background doesn't lay out, so a reading can differ.

- It reaches no real Home Assistant, runs at fixed times, and keeps Håg's browser storage to itself.
- After an intended change, look over the new readings (the box at the bottom of the page) and save them as `tools/readings.json`.
- For layout work, `?size=450x800` runs it at another size, and `window.placements` holds where every block was put at each step, to compare before and after a change. Placements depend on the machine's fonts, so none are kept.

It checks readings and wording, not drawing: look at the test page for that.

## Third-party code

The plugin bundles one third-party file:

- `dist/assets/open-sans.ttf`: Open Sans, variable weight (300–800) and width (75–100%), unmodified. Source: [googlefonts/opensans](https://github.com/googlefonts/opensans) at commit `bd7e376`, `fonts/variable/OpenSans[wdth,wght].ttf`, renamed. SHA-256 `36643644f318a812aab2d2ed3bb98f8cf0872527f835fe9398d95fe6b9adb878`. License: SIL Open Font License 1.1, in `dist/assets/OFL.txt`.

Development tools vendor two packages. Each has its source, version, integrity hash and license next to it:

- `tools/vendor/home-assistant-js-websocket/`: Home Assistant's WebSocket client (Apache-2.0).
- `tools/vendor/mdi/`: the Material Design Icons Håg uses, for a stand-in `ha-icon` (Apache-2.0).

Neither is part of the installed plugin. Inside Home Assistant, Håg uses Home Assistant's own icons.
