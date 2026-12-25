# NFS II — PAKISTAN

A playable, fan-made 1997-style Pakistani street-racing game that runs entirely in the browser. **One self-contained HTML file** — no installation, no server, no internet connection, no external CSS, JavaScript, fonts or images at runtime.

**Open `NFS2PK.html` in Chrome, Edge, Firefox or Safari and press Start.** It works on desktop, laptop, tablet and phone.

---

## The game

It is a midnight run through six Pakistani cities in the mid-1990s. Pick one of 21 period cars from the showroom, choose a city, and race seven named rivals through rickshaws, buses, trucks and dhaba traffic. The handling is arcade: throttle, brake, steering, a handbrake for drift, and a gentle nudge from the city.

- **Three modes** — Quick Race, a six-round Championship with points and a season table, and Time Trial with saved best laps.
- **Six stages** — Karachi (Clifton Seafront, sunset), Lahore (Mall Road & Old City, dusk), Islamabad (Blue Area & Margalla Road, morning), Peshawar (Khyber Bazaar to Bala Hisar, golden dust), Quetta (Hanna Lake & Bolan Approach, afternoon), Murree (Mall Road Hill Climb, rain).
- **21 cars**, all modelled and painted in-engine: Suzuki FX, Mehran, Khyber, Margalla, Bolan, Potohar and Swift; Honda City 1995, Civic 1995 and Civic 1.6 1996; Toyota Corolla 1.6 (1986–96 family), Starlet and Hilux; Nissan Sunny; Mitsubishi Lancer and Pajero; Mercedes-Benz 230 (1970) and 200 (1985); BMW 320i (E30); Audi 100; Honda Accord.
- **Authentic street furniture** — Mazar-e-Quaid, Minar-e-Pakistan, Badshahi Mosque, Faisal Mosque, Bala Hisar, Hanna Lake, Murree pines; truck-art, chai dhabas, neon, flags, billboards, parked rickshaws and buses.
- **Period interface** — chrome italic type, sodium-orange and magenta, film grain, a 101 FM-style radio ticker, Urdu accents.

## Reference-photo showroom

The showroom now uses **real period studio reference photographs** for the cars where clean public references exist, mounted as a period dossier photo card:

- Suzuki FX, Mehran, Khyber, Margalla
- Honda Civic 1995 / 1996
- Toyota Corolla (E90 family), Starlet
- Suzuki Bolan, Potohar
- Mitsubishi Pajero (first generation)

Each photo car gets **3/4, side, front and rear** tabs where that view exists. Click the tabs, swipe the photo, or use `←` `→` to move between views. The card is credited to **PakWheels.com**, the source of the public studio photography. Paint swatches are hidden for photo cards because the reference is shown in its factory colour.

Cars without a clean public studio reference — including the Honda City 1995, Mercedes-Benz 230/200, BMW E30, Audi 100, Nissan Sunny and Mitsubishi Lancer — keep the hand-built **3D showroom model** and the full paint bay. The 3D model is also what the race uses, so on-track cars stay consistent and animated.

## Showroom, views and driving feel

- **Reference views** — the photo-card cars can be inspected from the front three-quarter, side, front and rear.
- **3D cars** — drag or use `←` `→` to spin the car; paint swatches repaint it instantly.
- **Living player car** — body yaw, lean, suspension squat, engine vibration and brake-light bloom react to steering, throttle and braking.
- **Three cameras** — chase, close chase and a cockpit view with windscreen frame, A-pillars, rear-view mirror and bonnet. `C` cycles them on desktop; the **CAM** button does it on touch.
- **Speed and corners** — camera shake, body roll, steering sensitivity and road curvature are wired into the driving model; steering at a standstill no longer slides the car sideways.
- **Track preview** — the route map is oriented from the start/finish line so it reads in the direction you actually drive it.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Accelerate | `↑` / `W` | ▲ pedal (hold) |
| Brake | `↓` / `S` | ▼ pedal (hold) |
| Steer | `←` `→` / `A` `D` | ◀ ▶ pads (hold) |
| Handbrake / drift | `Shift` or `Space` | **H** button (hold) |
| Camera | `C` | **CAM** button |
| Horn | `H` | — |
| Restart race | `R` | Pause → Restart |
| Pause / back | `Esc` | **II** button |
| Mute | `M` | Options → Music / Effects |
| Menus | arrows + `Enter` | tap |

Phones and tablets get the touch overlay automatically. It uses pointer capture for reliable multi-touch, suppresses scroll/zoom gestures on the controls, respects notches/safe areas, and reduces render resolution on handheld screens to keep the frame rate up.

## Audio

All sound is synthesised live with the Web Audio API: a layered engine note that follows rpm and gear, tyre squeal, collisions, a two-tone truck horn, and six original radio loops (Karachi synth-funk, Lahore bhangra, Islamabad pop, Peshawar qawwali, Quetta ambient, Murree rain-lofi). Music and effects have separate switches in Options.

## Saving

Best laps, car/paint choice and championship progress save automatically to the browser's `localStorage`. Clearing site data resets the garage.

## Under the hood

- One HTML file: all CSS, game data, audio synthesis, car/scenery art and the engine are inline. No network requests and no external files.
- The road is a pseudo-3D segment renderer with curves and hills; on-track cars use cached low-poly sprites, while the showroom uses either a reference photo card or the live 3D mesh.
- Everything is procedural Canvas 2D and Web Audio except the embedded reference photographs.
- Touch detection uses coarse-pointer/touch-point capability, not just screen width, and the game adapts resolution and draw distance on handheld hardware.

## Reference photography

Studio reference photographs are by **PakWheels.com**, used here for a non-commercial fan tribute and credited in the showroom card. They remain the property of their respective owners. Cars for which no clean reference was available use the in-engine 3D model.

## Credits

- **Game engine, physics, AI, race flow, 3D car art, scenery and effects** — Lead
- **Interface, showroom, typography and responsive shell** — UI
- **Synthesised audio and city radio** — Audio
- **Car roster, stage data and copy** — Content

Fan-made tribute. Not affiliated with Electronic Arts or any car manufacturer. No external assets or networks are required at runtime.
