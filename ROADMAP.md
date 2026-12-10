# Roadmap

Håg grows one milestone at a time. Each milestone is a minor version (0.2, 0.3, …) until 1.0, which is feature complete. Until then every build is a pre-release, and builds between milestones are patch versions (0.1.1, 0.1.2, …). From 1.0, pre-releases are marked as such and patch versions are bug fixes.

The criteria under each milestone are a working list. They'll be refined as each milestone is worked on, and this file is kept in step with the GitHub milestones and issues.

## 0.1 · The idle screen (pre-alpha) · released

The default screen when nothing else needs attention.

- [x] Dashboard strategy: one line of YAML creates the whole dashboard
- [x] Discovery from Home Assistant's registries, with no entity IDs in the code
- [x] Square-first layout with a diagonal split that also works in portrait and landscape
- [x] Clock and date
- [x] Outdoor conditions: temperature, humidity, air quality
- [x] One row per indoor floor: heating and cooling status, temperature, humidity, air quality, and who is on that floor
- [x] People away from home, and the next appointments from Home Assistant calendars
- [x] Icons from Home Assistant's built-in icon set
- [x] Installs through HACS

## 0.2 · Weather and color · released

The idle screen's illustrated look, and how glances work.

- [x] Glance architecture: how glances are installed, turned on and configured, documented (shipped in 0.1.2)
- [x] Glances appear only when relevant and give way to the default glance (Overview) afterwards (shipped in 0.1.2)
- [x] Several glances take turns on a 30-second timer, adjustable in YAML (shipped in 0.1.2)
- [x] Animated weather background for all 15 Home Assistant weather conditions
- [x] Day and night colors, switching at sunrise and sunset (shipped in 0.1.2)
- [x] Bundled typeface (shipped in 0.1.1)
- [x] Icon refinements to suit the new backgrounds

## 0.3 · Alerts and notices · released

- [x] The alert row shows real alerts, with clear severity (information, warning, critical)
- [x] Alerts for water leaks; smoke, CO and gas; doors, windows, garage doors and gates left open; locks; and air quality
- [x] Weather alerts from MeteoAlarm, DWD, Environment Canada, NINA, NWS Alerts, Weather Alerts and CAP Alerts
- [x] Glances can send alerts to the alert row
- [x] Håg's own notices shown in the alert row
- [x] Priority and rotation when several notices are active

## 0.4 · Configuration editor (alpha) · released

- [x] A visual settings editor in Home Assistant's dashboard editor, matching the YAML
- [x] Settings for people and calendars, including colors and linked people
- [x] Settings for each glance
- [x] Settings for alerts: which are on, their sensors, thresholds and timings
- [x] Warnings for entities missing an area or other fields Håg uses

## 0.5 · Appliance glance · released

The first glance after Overview: washers, dryers, washer-dryers and dishwashers.

- [x] Glances take turns, the default glance among them, with no priority or cooldown
- [x] Transitions between glances (0.5.1)
- [x] Touch to move between glances
- [x] Snoozing alerts by touch
- [x] Shows while a machine is running, and for a while after its cycle ends
- [x] Cycle progress, time remaining and finish time
- [x] Current phase (wash, rinse, spin, dry) where available
- [x] Up to three machines together
- [x] A finished load waiting to be emptied (until the door opens, where a door sensor exists)
- [x] Errors shown clearly
- [x] Alert settings for each glance
- [x] An overall easter eggs setting
- [x] Layout helpers for glance authors
- [x] Installs through the Home Assistant Marketplace, with the first build after the Marketplace's stable release (0.5.1)

## 0.6 · Glance instances · released

- [x] A glance can show up to three instances (a printer each, say), sharing its turn
- [x] A clock wipe between instances, made to be reused
- [x] Taps step through instances without restarting the turn

## 0.6.1 · 3D printer glance · released

- [x] Bambu Lab printers
- [x] Shows while a print is running, and for a while after it finishes or fails
- [x] Progress, time remaining and estimated finish time
- [x] State at a glance: preparing, heating, printing, paused, finished, failed
- [x] Print name, and a model preview or camera image where available
- [x] Camera as snapshots, or live at up to one frame a second
- [x] Nozzle, bed and chamber temperatures, and fans
- [x] Two-nozzle printers, with tool changers planned
- [x] Progress in the loaded filament's color
- [x] More than one printer: up to three take turns, most urgent first, with a count of the rest

## 0.6.2 · 3D printer alerts and fixes · released

- [x] Alerts for a finished print and a failed print, with settings; a tap dismisses either, and the printer leaves
- [x] Light text over the printer's picture by day, as at night
- [x] The Appliances glance's clock clear of the dividers, like the other glances' clocks and the split
- [x] After Home Assistant restarts, a machine or printer that already finished isn't shown as just ended
- [x] Overview's calendar fetch retried when it fails, as while Home Assistant starts
- [x] The editor: a reset for each color, and calendar linking for each person

## 0.6.3 · More 3D printers · released

- [x] OctoPrint, PrusaLink, Moonraker (Klipper) and Dremel
- [x] A cancelled print shows as Cancelled, without an alert (Bambu Lab reports a cancel as a failure)

## 0.6.4 · 3D printer errors · released

- [x] A printer that reports a problem during a print raises one warning, "… needs attention"
- [x] A printer that goes idle during its rest leaves the glance

## 0.7 · Code review and refactor, part 1 · released

- [x] Layout measures in batches; Workshop lays out only when a readout's shape changes
- [x] State changes passed on at most twice a second, and only to the parts that read what changed
- [x] The drum stops when nothing moves, and moves at 30 frames a second at most
- [x] The weather builds a layer when a condition first needs it
- [x] One copy of shared code, in the core: formats, drawing helpers, registries, kept runs, the split layout
- [x] A readings check on a stand-in Home Assistant

## 0.7.1 · Code review and refactor, part 2 · released

- [x] The typeface, the color math and the weather alert sources each have a tag of their own, so an update fetches them again only when they change
- [x] A check that a changed file gets a new tag

## 0.8 · Kurragömma glance

- [x] A clock face with a hand for each person Håg follows, pointing at where they are
- [x] Places from Home Assistant's zones, with states in between (on the way, say) from trackers that report more, such as iCloud3
- [x] The face drawn from the household's own places, changing as they do
- [x] Each person's hand in their color from the settings
- [x] An easter egg: shown only while easter eggs are on
- [x] Layout helpers reviewed as this glance is built

## 0.9 · Doorbell and deliveries glance

- [ ] Shows when someone is at the door, with a camera snapshot
- [ ] A package detected at the door, until it's picked up
- [ ] Which door
- [ ] Only people, packages and rings, not routine motion
- [ ] Snapshots only, nothing stored, and each camera can be turned off

## 0.10 · Display care

- [ ] Night dimming
- [ ] Burn-in protection
- [x] Light theme option (shipped in 0.1.2)
- [ ] Settings per display
- [ ] Round screens: what matters stays inside the circle, in every glance

## 0.11 · EV charging glance

- [ ] Shows while a car is plugged in or charging
- [ ] Charging power, and energy added this session
- [ ] Time plugged in, and when charging finished
- [ ] Car battery level and range, where a car integration provides them
- [ ] More than one charger
- [ ] Charger faults shown clearly

## 0.12 · Irrigation glance

- [ ] Shows while watering, and shortly before a scheduled run
- [ ] Active zone and time remaining
- [ ] Next scheduled run
- [ ] Skipped or delayed runs (rain, wind, freeze) with the reason
- [ ] Controller offline or in error

## 0.13 · Reach

- [ ] Accessibility review (contrast, motion, readability at a distance)
- [ ] Supported browsers defined and tested
- [ ] Runs smoothly on a Raspberry Pi kiosk
- [ ] Tested on other people's Home Assistant setups

## 0.14 · Localization and core cleanup

- [ ] All text in one place, ready for translations contributed by the community (24-hour time came in 0.3)
- [ ] More of the core in files of their own, each part as it settles. With more of them, their tags may be written from the files' contents by a script.

## 1.0 · Feature complete

- [x] One rotation: active glances take equal turns in the order they ask, the default first; no priority. Alerts only bring up the row.
- [ ] Stable settings format: from 1.0, a change migrates settings instead of clearing them
- [ ] Complete documentation
- [ ] Listed in the default HACS and Home Assistant Marketplace catalog
- [ ] Offered under Community dashboards when adding a dashboard in Home Assistant

## To be determined

- **Now playing** (after 1.0): what's playing in which room, with artwork.
- **Robot vacuum** (after 1.0): cleaning now and where, the map, stuck or in error, the dock needing attention.
- **Aircraft overhead**: flights passing nearby, from a local ADS-B receiver or Flightradar24, with the flight, its route and height.
- **Repetier-Server printers**: its integration is set up in YAML and registers no devices, so its printers can't be told apart on their own. Possible with a setting naming each printer's entities.
- **Settings import and export** (revisit at 1.0): worth it if it lets glances be bundled with their settings. Home Assistant's code editor already copies settings out and in.
