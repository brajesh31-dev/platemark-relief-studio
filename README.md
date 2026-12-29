# Platemark Relief Studio

![Crossed swell original virtual paper impression](site/art/swell.svg)

A fictional exhibition of four mathematical relief plates and six independently authored alternate directional studies. Platemark is a quiet, image-led studio website with a working local light bench. It is original educational visual design rather than a real paper manufacturer, atelier, client portfolio or physical material simulator.

## Explore

- [Plate register](site/work.html) — four case pages with separately composed illustrations and field notes.
- [Light bench](site/lab.html) — 25 × 17 rectangular samples, four analytic height fields, native controls and exact sample inspection.
- [Studio notes](site/studio.html) — six original alternate illumination studies.
- [Privacy and limitations](site/privacy.html) — locally calculated, no runtime account, collection, or storage.

The intended project Pages URL is https://brajesh31-dev.github.io/platemark-relief-studio/. A prepared deployment workflow is not evidence of hosted completion; verify its actual run before claiming a live service.

## Contents

- [Starting locally](#starting-locally)
- [What the light bench actually does](#what-the-light-bench-actually-does)
- [Four plates](#four-plates)
- [An example trial](#an-example-trial)
- [Exact coordinate convention](#exact-coordinate-convention)
- [Repository and verification](#repository-and-verification)
- [Original concept and rights](#original-concept-and-rights)

## Starting locally

Use Node 20 or later. No production dependencies are needed. Open the site from an approved local static server that maps the project prefix to the site directory, such as the included browser fixture; bare file URLs may prevent ES module loading. Run `npm test` for independent native model and source assertions. For the real browser harness use an already available Chrome-family executable and the pinned test-only Playwright tooling (see [verification](docs/TESTING.md)). The repository intentionally contains no runtime backend, build transpiler, external assets or package distribution.

## What the light bench actually does

Choose a field, set azimuth (0–359°), elevation (0–90°), and depth scale (0–100%). Values are finite rounded integers clamped to these ranges by the pure model. Native sliders provide direct keyboard/touch operation. Changing settings creates a draft; Apply light calculates the genuine applied plate. The named preset selector populates a draft without silently changing the displayed plate. A second identical Apply is a no-op. Undo restores the prior applied configuration and does not alter the independently selected sample. Reset returns to crossed swell at 45° azimuth, 35° elevation and 50% depth, resets the inspector to center, and empties the history. The Undo buffer retains up to 32 applied configurations.

The visual surface is not a pre-rendered light gradient that changes a CSS label. For each sample location the model differentiates an analytic height field, scales the gradient by the depth setting, constructs an upward normal and computes its signed dot product with the directional vector. The nonnegative clamped dot becomes the diffuse component; a fixed ambient fraction prevents a purely black floor. The result drives actual RGB fill attributes on 425 SVG rectangles. Select a row and column with native selects to inspect the sample's coordinate, height, scaled gradient, unit normal, signed dot and shade factor. The highlighted marker follows that exact rectangle without changing the lighting history. Mean, minimum and maximum are arithmetic summaries of the 425 discrete shade factors, not measurements of physical materials.

```text
 native draft controls + optional preset
                │ Apply / Undo
         validated bounded settings
                │
       25 × 17 discrete coordinates
                │ analytic derivative
        scaled gradient → unit normal
                │ directional dot product
       clamped diffuse + ambient floor
          ┌─────┴──────────┐
      SVG RGB cells     numeric receipt
          │                 │
         sample selector + fixed marker
```

## Four plates

| Plate | Analytic height h(x,y) | What to explore |
| --- | --- | --- |
| Crossed swell | 0.22 sin(πx) cos(πy) | A crossed crest whose center normal tips horizontally |
| Oriented flute | 0.18 cos(2πx) | No vertical slope; a light direction can change only the horizontal contribution |
| Radial dome | 0.32 exp(−2(x²+y²)) | Zero gradient at center, smooth outward tipping slope |
| Diagonal ridge | 0.20 sin(π(x+y)) | Equal horizontal and vertical derivatives |

Each case illustration uses a separate denser 49 × 33 synthetic grid prepared from its own field and lighting settings. The image is intentionally graphic, not a photograph. Alternate light study art extends the visual archive with different field/angle/elevation/depth combinations. The live bench geometry stays 25 × 17 for a clear bounded model.

## An example trial

At the opening configuration the mean shade is 66.32%, minimum 50.82%, maximum 81.12%. The selected central sample has coordinates (0,0), height 0, horizontal slope approximately 0.346, vertical slope 0, signed dot 0.353, shade 50.82% and RGB(123,117,106). Set depth to its minimum with Home on the depth slider. The displayed plate remains the opening result until Apply. After applying zero depth, all 425 normals are up-facing; the shade is uniform 67.59% and every cell is RGB(164,156,141). Choose row 1 column 1 to move the marker to the upper left. Undo returns the prior nonuniform illumination while keeping that inspected sample.

Load Oriented flute into the draft and Apply. At 120° azimuth, 25° elevation, 70% depth the mean shade is 52.49%, minimum 27.81%, maximum 70.56%. Its center has height 0.126 and shade 56.12%. Elevation End and depth Home, then Apply, yields a flat plate at exactly 100% shade. Reset returns the original nonuniform result and zero Undo history.

## Exact coordinate convention

Coordinates are dimensionless. Horizontal x runs left to right; y runs top to bottom. Azimuth zero points rightward; azimuth 90° points down on the displayed plane. Positive elevation points upward off the plane. The unit vector is (cos a cos e, sin a cos e, sin e). The upward normal is normalize(−d h/dx, −d h/dy, 1) after multiplying both derivatives by the depth fraction. Shade is 0.24 + 0.76 clamp(N·L,0,1). Negative dot products retain only the ambient floor. Channels are independently rounded from the fixed base RGB (242,231,209) times shade. See the [model notes](docs/MODEL.md) for derivative formulas and numerical limits.

No cast shadows, self-occlusion, perspective, realistic scattering, surface texture, ray tracing, camera exposure, physical light or actual print measurements are modeled. A value of 50% is this model's scale, not calibrated embossing depth or brightness. This is local visual exploration, not lighting, fabrication, printing, workplace or engineering advice.

## Repository and verification

- [Model and invariants](docs/MODEL.md)
- [Original provenance](docs/PROVENANCE.md)
- [Design system and integration](docs/DESIGN.md)
- [Keyboard and accessibility](docs/ACCESSIBILITY.md)
- [Verification and deployment](docs/TESTING.md)
- [Security and privacy](SECURITY.md)
- [Contributions](CONTRIBUTING.md)
- [Support](SUPPORT.md)

The native test suite covers equivalent independent height formulas, finite-difference gradient oracles, independently constructed cross-product normals, bounds, exact flat and ambient cases, sample order and geometry, transactional history, validation, known receipts and static canonical/hash references. The prepared hosting gate runs these tests plus a real existing Chrome across four viewport widths and both motion preferences. It uploads the site only after the verification job succeeds; CodeQL is separate. Local evidence and hosted evidence remain distinct.

## Verified hosted source preview

The initial source commit `132142a19e97568b1eb4bf36c0b0e33238a3a1a5` passed [CodeQL 52433225903](https://github.com/brajesh31-dev/platemark-relief-studio/actions/runs/52433225903) but [Pages 52433225890](https://github.com/brajesh31-dev/platemark-relief-studio/actions/runs/52433225890) stopped on its browser fixture after eight passing native suites. Numeric option labels are one-based while values are zero-based; the fixture's ambiguous string selection matched the preceding option. The correction selects explicit option values and asserts actual selected values, retained sample, center coordinate and marker. Only the browser test changed; every runtime/art file remained identical. Exact corrected commit `6cb642601a434c63381c4755ffb75dd881651137` passed [Pages 52434544848](https://github.com/brajesh31-dev/platemark-relief-studio/actions/runs/52434544848) and [CodeQL 52434544831](https://github.com/brajesh31-dev/platemark-relief-studio/actions/runs/52434544831).

The live [Platemark bench](https://brajesh31-dev.github.io/platemark-relief-studio/lab.html) was independently exercised. Its opening 425 cells have 44 distinct actual fills and mean66.32%; a depth-zero draft leaves the applied receipt unchanged until Apply, then all 425 cells become RGB(164,156,141) at uniform67.59%. Undo restores the nonuniform field while retaining the selected top-left sample. Oriented flute changes the applied mean to52.49%; the visible center and retained corner each report height0.126 and shade56.12%. Reset restores the opening receipt and clears history. See [exact observed receipts](docs/TESTING.md#observed-hosted-and-public-native-checks).

Four actual GitHub security alert lists showed zero open alerts at the time of review; main only, zero open PRs/issues, website, sixteen topics, Discussions and automatic branch cleanup were verified. Broad deployed public byte/404 verification remains deferred, separate from local checks.

## Original concept and rights

The [official Framer Creative2tudio listing](https://www.framer.com/marketplace/templates/creative2tudio/) provided only a broad conceptual reference for oversized editorial type, deliberate space and image-led project pages. No marketplace preview source, template files, copy, project assets, plugins, fonts or visual compositions were used or downloaded. Platemark's code, wording and original synthetic SVG artwork are independently created. No affiliation, client or template remix is claimed. Source preview only; no separate distribution license, package registry or release is provided. See [NOTICE](NOTICE.md).
