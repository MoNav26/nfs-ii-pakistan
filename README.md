# NFS II — PAKISTAN

A playable, fan-made 1997-style Pakistani street-racing game that runs entirely in the browser. It is a **static game folder**: no build step, account, external CDN, or network request is needed to play from the included files.

**Open `index.html` in Chrome, Edge, Firefox or Safari and press Start.** `NFS2PK.html` remains as a compatibility launcher. It works on desktop, laptop, tablet and phone.

---

## The game

It is a midnight run through six Pakistani cities in the mid-1990s. Pick one of 21 period cars from the showroom, choose a city, and race seven named rivals through rickshaws, buses, trucks and dhaba traffic. The handling is arcade: throttle, brake, steering, a handbrake for drift, and a gentle nudge from the city.

- **Five modes** include Quick Race, Championship, Time Trial, Checkpoint Blitz and Knockout.
- **Six stages** — Karachi (Clifton Seafront, sunset), Lahore (Mall Road & Old City, dusk), Islamabad (Blue Area & Margalla Road, morning), Peshawar (Khyber Bazaar to Bala Hisar, golden dust), Quetta (Hanna Lake & Bolan Approach, afternoon), Murree (Mall Road Hill Climb, rain).
- **21 cars**, all modelled and painted in-engine: Suzuki FX, Mehran, Khyber, Margalla, Bolan, Potohar and Swift; Honda City 1995, Civic 1995 and Civic 1.6 1996; Toyota Corolla 1.6 (1986–96 family), Starlet and Hilux; Nissan Sunny; Mitsubishi Lancer and Pajero; Mercedes-Benz 230 (1970) and 200 (1985); BMW 320i (E30); Audi 100; Honda Accord.
- **Authentic street furniture** — Mazar-e-Quaid, Minar-e-Pakistan, Badshahi Mosque, Faisal Mosque, Bala Hisar, Hanna Lake, Murree pines; truck-art, chai dhabas, neon, flags, billboards, parked rickshaws and buses.
- **Period interface** — chrome italic type, sodium-orange and magenta, film grain, a 101 FM-style radio ticker, Urdu accents.

## 3D showroom and reference photos

All 21 cars open on a 3D turntable. Drag to rotate, pinch or scroll to zoom, and use Fit to reset framing. Paint swatches change the model. The Reference button also offers period studio photographs for these cars.

- Suzuki FX, Mehran, Khyber, Margalla
- Honda Civic 1995 / 1996
- Toyota Corolla (E90 family), Starlet
- Suzuki Bolan, Potohar
- Mitsubishi Pajero (first generation)

Use the tabs, swipe the photo, or press the left and right arrows to browse available angles. PakWheels.com photographs retain their original colours.

The garage and race share a model library. The race uses reduced detail on distant cars.

## Showroom, views and driving feel

- **Reference views** — the photo-card cars can be inspected from the front three-quarter, side, front and rear.
- **3D cars** — drag or use `←` `→` to spin the car; paint swatches repaint it instantly.
- **Living player car** — body yaw, lean, suspension squat, engine vibration and brake-light bloom react to steering, throttle and braking.
- **Three cameras** — chase, close chase and a cockpit view with windscreen frame, A-pillars, rear-view mirror and bonnet. `C` cycles them on desktop; the **CAM** button does it on touch.
- **Street Cred** — link drifts and near misses into a multiplier, earn a style bonus, and review the run in the post-race recap.
- **Race assistant** — a lightweight optional brake/apex cue reads the next corners, including changing grip in rain and dust.
- **Speed and corners** — camera shake, body roll, steering sensitivity and road curvature are wired into the driving model; steering at a standstill no longer slides the car sideways.
- **Track preview** — the route map is oriented from the start/finish line so it reads in the direction you actually drive it.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Accelerate | `↑` / `W` | ▲ pedal (hold) |
| Brake | `↓` / `S` | ▼ pedal (hold) |
| Steer | `←` `→` / `A` `D` | Drag wheel or hold steering buttons |
| Handbrake / drift | `Shift` or `Space` | **DRIFT** (hold) |
| Nitro boost | `N` / `X` / `Ctrl` | **NOS** button (hold) |
| Camera | `C` | **CAM** button |
| Horn | `H` | — |
| Restart race | `R` | Pause → Restart |
| Pause / back | `Esc` | **II** button |
| Mute | `M` | Options → Music / Effects |
| Menus | arrows + `Enter` | tap |

Touch devices get proportional wheel steering or optional buttons. Standard controllers use RT for gas, LT for braking and LB for nitro.

## Install and offline play

Keep the folder intact for local play. For offline caching, serve it over HTTPS or localhost. Installation depends on browser support.

## Audio

All sound is synthesised live with the Web Audio API: a layered engine note that follows rpm and gear, tyre squeal, collisions, a two-tone truck horn, and six original radio loops (Karachi synth-funk, Lahore bhangra, Islamabad pop, Peshawar qawwali, Quetta ambient, Murree rain-lofi). Music and effects have separate switches in Options.

## Saving

Best laps, car/paint choice and championship progress save automatically to the browser's `localStorage`. Clearing site data resets the garage.

## Under the hood

- `index.html` is the canonical entry point. It contains the UI, gameplay, procedural Canvas art, game data, and audio synthesis; `vendor/` provides local rendering/platform modules and `assets/models/` contains local 3D models.
- Races require WebGL. If graphics become unavailable, the race pauses. Choose Resume to retry.
- Touch detection uses coarse-pointer/touch-point capability, not just screen width; safe areas, gamepad, haptics, adaptive quality, reduced motion, color-safe HUD colors, and visual viewport changes are handled at runtime.

## Reference photography

Studio reference photographs are by **PakWheels.com**, used here for a non-commercial fan tribute and credited in the showroom card. They remain the property of their respective owners. Cars for which no clean reference was available use the in-engine 3D model.

## Credits

- **Game engine, physics, AI, race flow, 3D car art, scenery and effects** — Lead
- **Interface, showroom, typography and responsive shell** — UI
- **Synthesised audio and city radio** — Audio
- **Car roster, stage data and copy** — Content

Fan-made tribute. Not affiliated with Electronic Arts or any car manufacturer. No external assets or networks are required at runtime.
