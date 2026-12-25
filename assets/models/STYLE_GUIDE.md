# NFS II: Pakistan — Original 3D Car Style Guide

Our own signature look — **1997 Street-Tribute Crisp Stylized Realism** (inspired by classic arcade racers like *Need for Speed II SE* / *Ridge Racer* meets authentic Pakistani road culture), NOT photoreal scans and NOT raw boxes.

## 1. Proportions & Silhouette ("Arcade Readability")
- **Recognizable real chassis proportions**, subtly accentuated for high-speed chase-cam clarity:
  - Slightly wider stance (+3–4% track width) and crisper shoulder flares so cars feel planted.
  - Slightly cleaner, bolder greenhouse framing (distinct A/B/C pillars and subtle tumblehome angle).
  - Real chassis ground clearance: kei/hatches sit tidy, sedans slightly lower/taut, `hilux`/`pajero`/`potohar` authentically tall and upright, `bolan` flat-nose cab-over.
- **No mushy melted curves, no razor-sharp box edges:** every body panel uses **beveled hard-edge creases** + smooth shaded curved panels (`Auto Smooth` ~38° / weighted normals) so studio lights and sunset skies roll smoothly across fenders while door lines, hoods, and bumpers stay crisp.

## 2. Signature Material Palette (Consistent Across All 21 Cars)
| Material Slot | Spec | Visual Feel |
|---|---|---|
| `Body_Paint` | Clearcoat lacquer (`metallic: 0.42`, `roughness: 0.20`, `clearcoat: 1.0`, subtle mica flake) | Deep glossy showroom finish — always responds cleanly to Garage color swatches |
| `Glass_Tinted` | Dark smoked blue-charcoal (`#0a1929`, `metallic: 0.86`, `roughness: 0.05`, `opacity: 0.74`, `DoubleSide`) | Reflective skyline/sunset mirrors that hint at dashboard & headrests inside |
| `Trim_Matte` | Charcoal satin rubber/plastic (`#161920`, `roughness: 0.68`) | Window frames, wipers, rub strips, bumpers (FX/Mehran/Khyber/Bolan/Potohar), mudflaps |
| `Chrome_Trim` | Mirror-bright vintage chrome (`#e6ecf4`, `metallic: 0.96`, `roughness: 0.10`) | W114/W123/E30 bumpers, window surrounds, exhaust tips, radio antenna, emblems |
| `Headlights` | Warm halogen glass (`#fff5da`, emissive `#ffe3a8`) | Subtle retro amber-warm glow at dusk/night (never harsh sterile LED white) |
| `BrakeLights` | Deep ruby lens (`#9e0b10`, emissive `#ff1f1a`) | Flashes bright red under braking + rear CHMSL bar |
| `Amber_Signal` | Saturated amber (`#ffa62e`) | Classic 80s/90s corner indicators & fender side repeaters |
| `Tire_Rubber` | Deep sidewall charcoal (`#121418`, `roughness: 0.92`) | Distinct sidewall shoulder torus separating tire from rim |
| `Rim_Metal` | Steel silver (`#8d97a3`) / Alloy (`#d4dce6`) / Gold rally (`#cfb468`) | Recessed dark inner barrel + visible disc/caliper behind spokes |
| `Plate_PK` | Embossed regional plates (`KHI`/`LHR`/`ICT`/`PEW`/`QTA`) | Green/blue province stripe with crescent emblem & corner bolts |

## 3. Standardized GLB Hierarchy & Export Contract
- **Orientation:** Forward = **`+Z`**, Up = **`+Y`**, Centered at `X=0, Z=0`, Tires resting on **`Y=0.00`**.
- **Scale:** Exact real meters matching `index.html` `dims` (`[L, W, H]`).
- **Triangle budget:** `10,000 – 22,000` tris (clean silhouette curves, zero hidden interior bloat).
- **Required Node Names:**
  - `Body_Paint` (paintable exterior hull)
  - `Glass_Windshield`, `Glass_Rear`, `Glass_Sides`
  - `Wheel_FL`, `Wheel_FR`, `Wheel_RL`, `Wheel_RR` (**origin strictly centered at each wheel axle**)
  - `Headlights`, `Taillights`, `BrakeLights`, `Plate_Front`, `Plate_Rear`
- **Export:** Binary `.glb`, embedded materials, textures `<= 1024px`, zero Draco dependency (fast direct load via `GLTFLoader`).

## 4. Pakistani Character Details (Subtle, Authentic)
- Regional plates matched to each car's iconic city (`KHI` for FX/Khyber/Civic 95/W114/W123/Bolan, `LHR` for Mehran/Margalla/Civic 96/Corolla/E30, `ICT` for Swift/City/Accord/Audi 100, `PEW` for Lancer/Pajero, `QTA` for Potohar/Hilux).
- Era-accurate touches: whip radio antenna, amber side repeaters, black mudflaps on 4x4s/pickups, rear wiper on hatches, roof basket on Bolan, spare tire on Potohar/Pajero, dual chrome tips on sport/GT trims.
- Optional tasteful subtle rear bumper charm / local decal variant later without cluttering the clean silhouette.
