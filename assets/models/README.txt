Drop sculpted `.glb` car models into this folder using the exact car ID filenames below.
When `THREE.GLTFLoader` is present on `http:`/`https:`, `window.NFSCarModels.loadExternalModel(carId)`
loads `./assets/models/<carId>.glb` and replaces the procedural car in both the Garage and Race.
On `file://` or if a file is missing (404), the game falls back seamlessly to the procedural model.

Expected filenames (21 cars):
- fx.glb        (Suzuki FX / Alto SS80)
- mehran.glb    (Suzuki Mehran / Alto CA71)
- khyber.glb    (Suzuki Khyber / Cultus SA310)
- city95.glb    (Honda City SX8)
- bolan.glb     (Suzuki Bolan / Carry ST90)
- starlet.glb   (Toyota Starlet EP80)
- potohar.glb   (Suzuki Potohar / Jimny SJ410)
- hilux.glb     (Toyota Hilux N80)
- margalla.glb  (Suzuki Margalla / Swift Sedan SF413)
- swift.glb     (Suzuki Swift EA/SF413)
- civic95.glb   (Honda Civic EG8)
- civic96.glb   (Honda Civic EK)
- corolla.glb   (Toyota Corolla AE101)
- sunny.glb     (Nissan Sunny / Sentra B13)
- lancer.glb    (Mitsubishi Lancer CB/CD)
- pajero.glb    (Mitsubishi Pajero L040/V20)
- merc70.glb    (Mercedes-Benz 230 W114)
- accord.glb    (Honda Accord CB7)
- e30.glb       (BMW 320i E30)
- w123.glb      (Mercedes-Benz 200 W123)
- audi100.glb   (Audi 100 C3)
