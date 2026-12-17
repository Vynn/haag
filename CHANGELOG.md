# Changelog

All notable changes, by version. Versions follow the [roadmap](ROADMAP.md): a minor version per milestone, and until 1.0 patch versions for the builds between them.

## 0.8.0 · unreleased

A new glance, Kurragömma: where everyone is, on a clock face. A pre-release.

### Added

- Kurragömma glance (`kurragoemma`), built in and off until turned on: a painted clock with a hand for each person, in their color, pointing at the zone they're in or at a state in between: Wayward, On the Move, Lingering, Wandering or Being Cheeky. It takes turns on the screen for ten minutes after someone arrives at or leaves a zone. It's an easter egg, so it shows only while easter eggs are on. See [configuration](docs/configuration.md#glances).
- Its face is drawn from your own zones. Home is at the top and the others follow by distance; zones with the same name or kind share a place, and when there are more than fit, those nobody has visited for longest are left out.
- On the Move and Lingering come from Home Assistant's Proximity integration or from iCloud3. Without either, people outside every zone are Wandering.
- Wayward is for anyone outside every zone more than 150 km from home, moving or not: away on a trip, say. It's on the face whenever someone has a GPS tracker.
- For development, the readings check also runs a made-up household for this glance. See [development](docs/development.md#readings-check).

### Changed

- People with no tracker no longer raise a setup warning while Kurragömma is on: they're shown there, as Being Cheeky.
- With another glance as the default, Overview takes turns with it, unless you turn Overview off. To keep only your own default on screen, turn Overview off in the editor or with `glances.sinnesro.enabled: false`.

### Fixed

- Overview disappeared when another glance was the default. It counted as off without an entry of its own, and even turned on it never came up. Its switch in the editor now shows on unless it's turned off.
- After a load, the default glance comes first. The first turn used to go to whichever glance was ready soonest. Now the others wait for the default to load, up to 2 seconds.

### Breaking

- For glance authors: Håg pairs blocks across the split by itself. The `pair` layout helper is gone, and `starts` no longer takes a `margin`: it keeps the one Overview and Workshop both used. See [layout helpers](docs/glances.md#layout-helpers).

### Known issues

- Not yet seen on a wall display or a Raspberry Pi. It was checked on stand-in data, and for a short while against a live Home Assistant on a desktop.
- Proximity works out a direction only when a tracker reports. Someone who stops while their tracker goes quiet can stay On the Move until it reports again.
- With more than seven people, several at one place can hide some of each other's monograms.

## 0.7.2 · 2026-12-07

A fix from the live check of 0.7.1. A pre-release.

### Fixed

- The Workshop glance's "needs attention" alert stayed on long after a problem was dealt with, sometimes for a whole print. A Bambu Lab printer keeps warnings on its error list after they're resolved, and some never clear. Now a printer needs attention only while its print is paused for a problem, and the alert goes when it resumes.

### Known issues

- Not yet seen on a real printer: the alert going when a paused print resumes. Checked with sample states only.
- Still not seen on an install: an update leaving the typeface and the core's own files in the browser's cache (from 0.7.1).

## 0.7.1 · 2026-11-16

The second part of the code review and refactor: an update fetches only what changed. A pre-release.

### Added

- For development, a check that a file with a tag of its own gets a new tag when it changes. See [development](docs/development.md#file-tags).

### Changed

- An update no longer fetches the typeface again. Every file carried the update's tag, so each update downloaded all of Håg: 663 KB, 520 KB of it the typeface. The typeface now has a tag of its own, and an update fetches about 140 KB.
- The core's color math and its weather alert sources are in files of their own, in `dist/core/`, each fetched again only when it changes. Nothing reads or looks different.

### Known issues

- Not yet seen on an install that the next update leaves the typeface and the core's own files in the browser's cache. A reload does take them from the cache.

## 0.7.0 · 2026-11-13

The first part of a code review and refactor. Håg does much less work to show the same things, and its glances share more of the core. Nothing should look or read differently, except as noted under Changed. A pre-release.

### Added

- For glance makers, more from the core: Home Assistant's registries (`haag.registry`), a list of the entities a glance reads (`haag.watch`), number, time and duration formats (`haag.format`), small drawing helpers (`haag.draw`), kept runs for things that run and end (`haag.runs`), and helpers and styles for blocks along the split (`haag.layout`). See [glances](docs/glances.md#what-håg-provides).
- A readings check for development: Håg on a stand-in Home Assistant, with one machine or printer for each supported integration, compared with kept readings. See [development](docs/development.md#readings-check).

### Changed

- Laying out the Overview and Workshop glances takes about a fifth of the time. They used to measure each piece of text on its own, making the browser lay the page out over a hundred times; now they measure in batches.
- Home Assistant's state changes are passed on at most twice a second, and each part of Håg looks at them only when something it reads changed. It used to redo everything on every change in the house, several times a second. A reading can now show up to half a second later than it did.
- The Workshop glance lays out again when a readout's shape changes (99° to 100°), not on every degree.
- The Appliances glance's loads move at 30 frames a second at most, and nothing is computed while none moves. They used to follow the display's rate, also when everything was paused or ended.
- The weather draws rain, snow, hail, fog, wind and the exceptional scene when a condition first needs them, not all at the start and again on every resize. Starting up draws less than half as much; the first switch to a condition takes about a hundredth of a second longer.
- Inside: one copy of what was written two or three times. Appliances and Workshop keep their runs through the core; Overview and Workshop share one split layout and its styles; rain, snow and hail are built by one routine; glances get the registries from the core and no longer fetch them again.

### Fixed

- The weather kept listening for the reduced-motion setting after its glance was removed.

### Known issues

- On a narrow portrait screen, the Workshop glance's clock can come out about a pixel different in size and place from one layout to the next. Found in this review; 0.6.4 does the same.
- The timings behind this release were taken on a desktop computer. Frame rates on a wall display or a Raspberry Pi haven't been measured yet.

## 0.6.4 · 2026-11-12

3D printers from five integrations, with alerts when a print finishes, fails or needs attention, and fixes. Includes 0.6.2 and 0.6.3. A pre-release. See [alerts](docs/alerts.md#3d-printer-alerts) and [3D printers](README.md#3d-printers).

### Added

- The Workshop glance's `error` alert: a warning, "Bench needs attention", while a printer reports a problem during a print. For Bambu Lab, anything on its error list, a print error, or a pause it didn't ask for; for PrusaLink, attention. A tap snoozes it for 15 minutes; it goes when the problem clears. Meanwhile the printer's state shows in the warning color, and the printer comes right after failed ones in the turns. See [alerts](docs/alerts.md#3d-printer-alerts).

### Fixed

- A printer that went idle during its rest stayed on the Workshop glance with no state and a stale time left. It now leaves, as when its door opens.

### Known issues

- OctoPrint, PrusaLink, Dremel and Moonraker printers aren't tested on real printers yet.
- Moonraker reports progress and layers as 0 while a print is paused, so the progress line empties during a pause.
- A printer that goes offline during a print leaves the Workshop glance without a notice.

## 0.6.3 · 2026-11-12

More 3D printers, and cancelled prints. Not released on its own: it's part of 0.6.4.

### Added

- The Workshop glance reads OctoPrint, PrusaLink and Dremel 3D Printer (core) and Moonraker (custom, for Klipper) printers, as well as Bambu Lab: each one's state, progress, end, print name and temperatures, and its camera or the print's thumbnail. Layers and the part fan where the printer reports them. Readings an integration has off by default show once they're turned on in Home Assistant. Not tested on these printers yet. See [3D printers](README.md#3d-printers).
- A cancelled print shows as Cancelled, with no alert, and the printer leaves after its rest or when its door opens. OctoPrint has no state for it: a print that goes back to idle short of 100% is taken as cancelled. Bambu Lab reports a cancel as a failure, so there it still shows as Failed.

### Changed

- The print's picture, when it's a cover or thumbnail, is fetched again when the print changes.

## 0.6.2 · 2026-11-12

3D printer alerts, and fixes. Not released on its own: it's part of 0.6.4.

### Added

- The Workshop glance's alerts: a print finished (information) or failed (a warning). A tap dismisses either, and the printer leaves the glance; tapped, it shows that printer. Each can be turned off. See [alerts](docs/alerts.md#3d-printer-alerts).
- In the editor, Reset beside each color that's set, back to the color Håg finds; and calendar linking for each person: off, they have no calendar, even one matching by name (`false` under `providers.people.calendars`). See [configuration](docs/configuration.md#people).

### Changed

- The Workshop glance: over the printer's picture, the text is light by day too, and the picture is dimmed toward the night sky, so text reads on a camera's dark frame.

### Fixed

- The Appliances glance's clock no longer sits across the dividers: with two machines it moves into the upper-left half, a gap from the divider; with three, into the top third ([#1](https://github.com/Vynn/haag/issues/1)).
- After Home Assistant restarts, a machine or printer that had already finished no longer shows as just ended on a display with no record of it.
- Overview's appointments no longer show "Err" while Home Assistant is still starting: a failed fetch is tried again up to three times, 10 seconds apart.

## 0.6.1 · 2026-11-09

The Workshop glance: 3D printers while they print, up to three taking turns. A glance's alert settings move into its own entry. With 0.6.0's glance instances. A pre-release. See [configuration](docs/configuration.md#glances).

### Breaking

- A glance's alert settings move from `alerts.<glance>` into the glance's own entry, `glances.<glance>.alerts`. Settings left at the old place are ignored, with a notice. `alerts.turn`, `alerts.core` and `alerts.weather` stay where they are. See [configuration](docs/configuration.md#glances).

### Added

- The Workshop glance (`verkstad`), off until turned on: 3D printers while they print, and for a while after a print ends or fails, until the printer's door opens. One printer at a time, up to three taking turns, failed first, then finished, then the closest to finishing, with a count of the rest. Each shows its camera (snapshots, or live at a frame a second), else the print's cover picture; its state; the print's name, layer, time left and end; nozzle, bed and chamber temperatures and fans; and progress along the split in the loaded filament's color. Bambu Lab printers for now. Settings `rest` and `camera`. See [configuration](docs/configuration.md#glances).

### Changed

- A glance's name is just its name, and "glance" is lowercase: Overview Glance is now Overview, Appliance Glance is Appliances. Messages that name a glance say so: "the Overview glance".
- The editor's Alerts section is gone. Each glance's alerts follow its settings, in a section of their own that starts closed and closes when the glance is turned off. Household and weather alerts are in Overview's section, and the alert turn length in General.

### Known issues

- By day, text over a dark camera picture can be hard to read.

## 0.6.0 · 2026-11-09

Glance instances, for the Workshop glance. Not released on its own: it's part of 0.6.1.

### Added

- Glance instances: a glance can show up to three things one at a time, a printer each, say, sharing its turn evenly. Taps step through them without restarting the turn, and an instance's alert, tapped, shows that instance. See [glances](docs/glances.md#instances).
- A clock wipe between instances: the next sweeps in around the center, from the split, in a second.

## 0.5.1 · 2026-11-07

Transitions between glances, and Håg's own clock. Installs through the Home Assistant Marketplace. A pre-release. See [glances](docs/glances.md#transitions).

### Added

- Transitions between glances, in 1.3 seconds: the split turns into the machines' parts, splitting and merging on the way, while the text bursts out and in and the clock slides and scales to its new place. With reduced motion, a crossfade. For glance authors: `parts()`. See [glances](docs/glances.md#transitions).
- The clock is Håg's, and Appliance Glance now shows it: half again the size of the machines' names, its colon on the drum's axis, at the center or just above the alert row. A glance that doesn't place it shows it front and center. For glance authors: `haag.clock`. See [glances](docs/glances.md#the-clock).
- Install steps for the Home Assistant Marketplace (2026.11 and later) beside HACS (2026.10), with one link that opens either, and how to get pre-releases. See the [README](README.md#install).

### Changed

- Overview Glance: with a wide time, such as 21:59 or 12:38, the time and the top floor stay centered on the middle, the clock closer to the left edge, instead of sliding up the split.
- Appliance Glance: to make room for the clock, two machines' text sits out along each part's middle instead of side by side at the center, and text slides straight up and down to clear the clock and the alert row. Text shrinks to fit, so it can be smaller than before.

### Known issues

- After Home Assistant restarts, a machine that still reports its last cycle as finished can show "Cycle ended" for up to `rest`, on a display with no record of that cycle.

## 0.5.0 · 2026-11-04

The Appliance Glance, and glances taking turns, with touch. A pre-release. See [glances](docs/glances.md).

### Added

- Glances take turns with the default glance, all equal, in the order they ask, `cycle` seconds each (now 10 to 60). A glance that's done leaves at once; alerts bring up only the alert row.
- Touch: a tap on the right half of the screen shows the next glance, on the left half the one before.
- Touching an alert: the first tap shows its glance, the next snoozes it, with an undo. Snoozes are kept on the display, for each alert's `snooze` setting. Glances can make an alert dismissable instead (`dismiss: true`).
- Appliance Glance (`vitvaror`), built in and off until turned on: washers, dryers, washer-dryers and dishwashers while they run. Up to three share one drum, each with its contents, a progress ring and its time left; more wait their turn. Machines starting and stopping sweep the drum's parts to their new places, one change at a time. After a cycle ends, a machine rests on the glance with an alert until its door opens, the alert is dismissed, or `rest` runs out. Reads SmartThings, Whirlpool Appliances, Home Connect, Miele, LG ThinQ, SmartThinQ LGE Sensors and Sub-Zero. Settings: `rest`, `easter_eggs` and `doors`. See [configuration](docs/configuration.md#glances).
- Alert settings for glances: each of a glance's alerts can be turned off or given a snooze, under `alerts.<glance>.<alert>`, in YAML or the editor's Alerts section. For glance authors: the manifest's `alerts`. See [glances](docs/glances.md#alerts).
- For glance authors: `haag.layout.on(stage)`, helpers for measuring content and placing it along the split (Overview Glance's, moved to the core); glance settings of type `links`, and `gui: false` to keep a setting to YAML.
- An overall easter eggs setting (`easter_eggs`, on by default, in the editor's General section) that every glance follows; a glance's own setting can still turn them off just for it. For glance authors: `haag.easterEggs`.

### Changed

- Information alerts are near-white with dark text, by day and by night, to be read first.
- The default glance takes turns with the others instead of waiting until they're done.

### Known issues

- After Home Assistant restarts, a machine that still reports its last cycle as finished can show "Cycle ended" for up to `rest`, on a display with no record of that cycle.

## 0.4.0 · 2026-11-02

The configuration editor: the first alpha. A pre-release. See [configuration](docs/configuration.md).

### Added

- A settings editor in Home Assistant's dashboard editor (⋮ → Edit dashboard), built from Home Assistant's own form: general settings, each glance, people and calendars, outdoor sensors, floors and alerts. It edits the same settings as the YAML, writes only what changes and keeps everything else.
- Alert settings, in the editor and as YAML: which household alerts are on, sensors to leave out, timings, limits, the turn length, and the weather alert source (`alerts`). In the editor, turning an alert on lists the sensors Håg found for it, to untick any that aren't really that thing. See [configuration](docs/configuration.md#alerts).
- Settings for each glance: a glance lists its settings in its manifest; Håg checks them, fills in defaults and shows them in the editor, in a section per glance with its on/off switch in the header. See [glances](docs/glances.md#settings).
- Overview Glance settings: how many appointments (`appointments`), how many days ahead (`days`), and easter eggs on or off (`easter_eggs`).
- Setup warnings: sensors Håg uses that have no area, areas with no floor, and people who are never shown, at the top of the dashboard editor and for five minutes in the alert row; in the editor also a missing outdoor floor, readings in units Håg doesn't read, and a missing sun entity or Moon integration. Each says what follows from it. `warnings.ignore` (YAML only) leaves things out. See [configuration](docs/configuration.md#setup-warnings).
- Things left open or unlocked can turn into a warning: after a time (`warning_after`), or while still open from a time of day (`warning_at`) until another (`warning_until`, else sunrise, else 6:00). Off unless set. The warning shows the longest time open.
- People and calendar colors: a person's icon border and initials, and an appointment's icon and time, take a color. It's the one set in settings, else the calendar's from Home Assistant, else one of six from Håg's palette; a person and their calendar share it. Colors keep their hue and shift in lightness to stay readable by day and by night. See [configuration](docs/configuration.md#people).
- Settings for each person's calendar and colors (`providers.people.calendars`, `colors`). People match their calendars by name without them. In the editor, each person has their calendar, color and who they follow.
- For glance authors: `haag.colorOf(entity_id, on)`, and each person's calendar in `haag.providers.people.calendars`.

### Changed

- Household alerts are off until turned on in settings (`alerts.core.<alert>.enabled`). Weather alerts stay on.
- Every setting is checked the same way: one it can't use gives a notice and falls back to its default.
- Linked people (`providers.people.links`) can be set in the editor; they were YAML-only.

### Fixed

- Overview: the bottoms of letters such as g and y in appointments are no longer cut off.

### Known issues

- In the editor, a color can't be cleared: to go back to the color Håg finds, remove it in the code editor.
- In the editor, a calendar Håg matched to someone can be changed, but not unlinked.

## 0.3.0 · 2026-11-01

Alerts and notices. A pre-release. See [alerts](docs/alerts.md).

### Added

- Alerts in the alert row at three severities: information, warning (yellow) and critical (red), each with its own icon. Only the highest severity present shows; its alerts take turns every 8 seconds, newest first, sliding in from the right. A more severe alert cuts in at once. Long text shrinks to fit one line. The row hides when there's nothing to show.
- Household alerts, found by device class: smoke, carbon monoxide and gas alarms (critical, holding the row); water leaks (a warning, critical after 15 minutes); doors, windows, openings, garage doors and gates left open, and locks left unlocked (information after 5 minutes); jammed locks; indoor CO₂, PM2.5, radon and carbon monoxide past their limits; and outdoor air quality by the scale of the integration reporting it.
- Weather alerts from NINA, Environment Canada, DWD, MeteoAlarm, CAP Alerts, NWS Alerts and Weather Alerts, one source at a time. Extreme alerts hold the row; alerts starting within a day show beforehand.
- Håg's notices (settings it can't use, glances that didn't load, sources it can't read) show in the alert row as well as the browser console.
- Glances can send alerts through `haag.alerts`, the same API Håg's own alerts use.
- Håg's version, shown small at the bottom center for testing.
- Test page: a sample alert, and sample weather alerts in each supported source's shape.

### Changed

- For glance authors: `haag.alert` is now `haag.alertrow`, and its event `haag-alertrow`.
- Times follow Home Assistant's time format, 12 or 24 hours: in alerts, and in Overview's clock and appointments.
- Outdoor air quality skips PurpleAir's VOC index, prefers Google Air Quality's local index over its universal one, and uses AirVisual's and Tomorrow.io's China index when Home Assistant's country is China.
- The alert row no longer shows Håg's version.

### Known issues

- Sensors that Home Assistant classes like the real thing raise alerts: a rain sensor as a water leak, a remote lockout as a lock, an appliance door as a door. They can be left out once the configuration editor arrives, expected in 0.4.

## 0.2.0 · 2026-10-28

Weather and color. A pre-release.

### Added

- Weather backgrounds: an illustrated, animated scene for each of Home Assistant's 15 weather conditions, changing smoothly from one to the next. The sun and moon cross the sky with the day, the moon shows its phase, and clouds, rain and snow follow the wind.
- The moon's phase from Home Assistant's Moon integration, found automatically (`providers.outdoor.moon`).
- Appointments that are soon show their location (up to the first comma or parenthesis) under the title.

### Changed

- The weather comes from any weather entity when the Exterior floor has none.
- Appointment lines start at the outdoor temperature and each runs to the split, cut off where it would cross it, instead of being trimmed to the second-longest line.
- "Soon" (the breathing) now means starting within the hour, or started within the last two hours and still on; an all-day event today counts when nothing else does.
- Icons are sized to the digits beside them, from the baseline to the digit tops, so they no longer look uneven. Spacing is unchanged.
- An idle thermostat shows the thermometer instead of the thermostat dial.

## 0.1.2 · 2026-10-28

A pre-release build of work toward 0.2.

### Added

- Glances: Håg's own units of display, distinct from Home Assistant cards. Each is turned on in settings, asks for the screen when it has something to show, and takes turns with others on a 30-second cycle (`cycle`). See [glances](docs/glances.md).
- The default glance (`default`), shown when nothing else needs the screen: Overview Glance, the idle screen from 0.1.
- A startup alert with a countdown, which turns critical with troubleshooting links if nothing can show after 60 seconds.
- Day and night colors, switching over 2.5 seconds at sunrise and sunset. The `theme` setting keeps one instead (`dark` or `light`).

### Changed

- The idle screen is now Overview Glance, in its own files under `glances/`. The alert row belongs to Håg itself, above every glance.
- The wireframe greys and the placeholder weather hatch are replaced by the palette: sky with a horizon glow outdoors, a calm base indoors.
- Without Home Assistant's sun entity, night now starts at 18:00 (was 20:00).

## 0.1.1 · 2026-10-27

### Added

- Open Sans, bundled with Håg, as the typeface for all text (SIL Open Font License 1.1). No external font service is used. Where it can't load, the system font is used instead.

## 0.1.0 · 2026-10-26

The idle screen (pre-alpha). First release.

### Added

- Dashboard strategy (`custom:haag`) that creates a full-screen dashboard from Home Assistant's registries.
- Idle screen with a diagonal outdoor/indoor split, laid out for square, portrait and landscape displays.
- Clock and date.
- Outdoor conditions: temperature, humidity and air quality, with automatic source selection.
- One row per indoor floor: heating and cooling status, temperature, humidity, air quality and people.
- People away from home, with profile pictures or initials.
- Upcoming appointments from Home Assistant calendars.
- Icons from Home Assistant's built-in icon set.
- Design studies for the layout, the day and night palettes, and the weather backgrounds.
