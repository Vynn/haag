# Design

Håg is meant to be read from across a room in a second or two, then left alone.

## Principles

- **Relevance over completeness.** Show what matters now; hide what doesn't exist on a given setup.
- **Show existing data only.** Håg displays what Home Assistant already knows; it doesn't create new data.
- **Errors are visible.** Missing or bad data shows "Err" rather than silently disappearing.
- **Calm by default.** Motion is slow and gentle, and it stops when the system asks for reduced motion.

## Layout

- Designed square-first, and laid out for portrait and landscape too.
- A diagonal line splits the screen: outdoors in the top left, indoors in the bottom right.
- Content sits in small blocks, each lined up against the diagonal, with the most important nearest the center.
- One unit of size (a share of the screen's shorter side) scales everything together, so proportions hold on any display.
- Three text sizes: the clock, a medium size and a small size.
- One typeface for every glance: Open Sans, bundled with Håg, so no font service is needed.

## Weather

The outdoor side carries an illustrated weather background for each of Home Assistant's 15 weather conditions. It's cel-shaded: flat colors with hard-edged highlights and shadows, light from the upper left, no gradients or blur.

- One shared set of elements (sun, moon, stars, clouds, rain, snow, hail, fog, wind and more) makes up every condition, so a change in the weather moves smoothly from one scene to the next.
- The sun and moon follow their real arcs across the day, and the moon shows its real phase.
- Wind sets the direction clouds, rain and snow travel.
- The weather stays behind the text, except for a few deliberate touches, such as snow settling on the alert row.

## Alerts

The alert row is a band across the middle. For information it's near-white with dark text, by day and by night, so it's read first. Warnings turn it yellow with dark text, critical alerts red with white text, by day and by night; those two colors appear nowhere else. Each severity has its own icon, sized to the text. Alerts take turns by sliding left, and the band's color fades between severities. See [alerts](alerts.md).

| | Night | Day |
|---|---|---|
| Information | `#FFFFFF` at 90%, with the day text color | The same |
| Warning | `#C99A3A`, with the night sky's color as text | `#F6D365`, with the day text color |
| Critical | `#C9433E`, white text | `#B42318`, white text |

## Day and night

Two palettes, a dark night and a bright day, switch at sunrise and sunset with a short transition. The target for all text is a contrast of at least 4.5:1 against the sky in every condition.

## People and calendars

People and calendars carry a color: on a person's icon border and initials, and on an appointment's icon and time. Any color keeps its hue and shifts in lightness until it reaches 4.5:1 on what it's drawn on, by day and by night, so it can carry text. Those without a color of their own take one of six, in turn, each 4.5:1 or better on the sky, its glow and indoors:

| | Night | Day |
|---|---|---|
| Ember | `#ED914C` | `#7A3C00` |
| Fern | `#8DBC58` | `#365501` |
| Lagoon | `#10C4BC` | `#025653` |
| Azure | `#54B3FD` | `#025081` |
| Violet | `#B298F9` | `#5B369E` |
| Orchid | `#E486C6` | `#87216E` |

Day values are deep because the day sky is much darker than the indoor side. Six keep them distinct; anyone can set their own.

## Kurragömma

A Mora clock: a painted case with a carved crown, white enamel and black iron hands. It has a palette of its own, in the weather's style: flat colors, a hard-edged highlight on the upper left, a shadow on the lower right, no gradients. The split stays as a slight change in the case's paint.

Where three colors are listed, they're the base, the highlight and the shadow.

| Role | Night | Day |
|---|---|---|
| Case, upper left and lower right of the split | `#223044`, `#1C2738` | `#C7D5D6`, `#BBCBCC` |
| Crown, hood and window frame | `#2C3B50`, `#3B4D66`, `#1D2737` | `#A9BEC1`, `#CFDCDC`, `#8EA5A9` |
| Beads round the dial | `#6E7F98`, `#8E9FB6`, `#4A5A72` | `#E4ECEA`, `#FFFFFF`, `#BCCBCB` |
| Enamel | `#D6CFBF`, `#E4DED1`, `#BCB4A3` | `#FCFAF4`, `#FFFFFF`, `#E8E2D5` |
| The hood's shadow on the enamel | `#ABA393` | `#DAD3C5` |
| The hands' shadows, at 50% | `#807767` | `#B8AC96` |
| Shadows on the case, at 42% by night and 22% by day | `#04070D` | `#29393D` |
| Names, markings, hands, the clock; highlight on the hub | `#16161B`, `#3A3A44` | `#1E1E24`, `#4A4A55` |
| Monograms, on the person's color | `#16161B` | `#FFFFFF` |
| Brass | `#9C7C38`, `#BE9C52`, `#6E5626` | `#C9A24A`, `#E8C96E`, `#9A7A2C` |
| The window's glass, and the frame's shadow on it | `#151D2A`, `#0D131D` | `#8FA3A8`, `#7D9196` |
| Roses, and their cups | `#C25B4E`, `#DB7B6C`, `#8E3B33`, `#6A2622` | `#C2412F`, `#E0705C`, `#8C2A1E`, `#701E16` |
| Tulips | `#D8CFBD`, `#EAE3D5`, `#B3A994` | `#F4EEE2`, `#FFFFFF`, `#DCD5C6` |
| Small flowers, and their centers | `#7AA0CC`, `#A2C1E3`, `#5A7DA8`, `#C29A45` | `#2F5E8F`, `#4F80B5`, `#1F466F`, `#DCA73F` |
| Leaves and stems | `#5E8A5C`, `#7CA678`, `#3F6440` | `#4C7A45`, `#6A9A60`, `#355A31` |
| Fine brush strokes | `#E3D9C3` | `#FFF8E8` |
| The tomte's hat | `#B5443A`, `#D2685C`, `#84302A` | `#C0392B`, `#E05A4A`, `#8C261C` |
| The tomte's beard, nose, coat and trousers | `#D9D3C7`, `#E3A08A`, `#556680`, `#3A4558` | `#EFEAE0`, `#E89A80`, `#5C6F8A`, `#44526A` |

Lengths are in units, a hundredth of the screen's shorter side; R is the dial's radius, 35.

- **Sections** are equal, Home at 12 o'clock: zones clockwise by distance, states back from 11.
- **Names** are on one circle outside the markings (.92 R), upright on the lower half, in one size: 2.7, shrinking to 70% to fit, then cut short, and never under 10 pixels. Home is bold and 1.22 times as large. The screen sets how many sections fit: 12 at most, 8 on a 320-pixel screen.
- **Markings:** a thick rule at .825 R and a thin one at .76 R, three ticks between places, and a four-pointed star at each place, larger at Home.
- **Hands:** the first person's is .72 R long and each next one .06 R shorter. With more than seven people the steps shrink, so the last is never under .36 R.
- **Each hand's ring** (.085 R) carries its person's color and a monogram: the first letters of up to three names, or the first two letters of a single one. A small pointer marks the place.
- **At a shared place** the longest hand points straight at it, and the others alternate 9° to its left and right.
- **The time** is Håg's clock at 4.4, below the center and under the hands, with HÅG at 1.7 under it.
- **The crown** is as tall as the screen allows, with a brass finial where there's room. A groove follows its edge, 1.35 in, and meets a seam along the hood, so no two lines cross.
- **Light on the crown and the hood** runs along each edge in a ribbon, widest where the edge faces the light or turns from it, and thins to nothing between. Ribbons never overlap a line beside them.
- **Flowers** fill each corner as far as it allows. Every flower and tendril grows from a stem, every curl ends in a round eye, and a shadow has exactly the shape of what casts it.
- **The pendulum** shows where there's room for it below the dial: on screens at least 1.46 times as tall as wide.
- **Motion:** a hand takes 1.8 seconds to its new place, once the glance is on screen, and the pendulum swings. With reduced motion, hands are just there and the pendulum hangs still.
- **The alert row** covers the dial; nothing moves aside for it.

## Design studies

The `design/` folder holds the working studies (open them in a browser):

- `wireframe-idle.html`: the idle screen layout.
- `palette-day-night.html`: the day and night palettes.
- `palette-people.html`: colors for people and calendars, and how calendar colors shift by day and night.
- `weather-study.html`: every weather condition, with controls for time, moon phase, wind and season.
- `kurragoemma-study.html`: Kurragömma's clock face, with controls for light, screen, people, zones and trackers. It also has a bezel for round screens, which isn't in Håg yet, and two directions that weren't chosen.
