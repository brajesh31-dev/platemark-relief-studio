# The mathematical relief model

The field is a dimensionless rectangle sampled on a 25-column ×17-row grid. Column i in 0…24 maps to x=i/12−1, row j in 0…16 maps to y=j/8−1. The endpoints belong to the discrete grid. A visual cell has width16 and height16 SVG units, so its origin is (16i,16j); this cell size is presentation geometry rather than the normalized spacing. The colored rectangle is a point-sampled visualization, not an integral over its area.

## Analytic derivatives

For crossed swell h=.22 sin(πx)cos(πy), hx=.22πcos(πx)cos(πy), hy=−.22πsin(πx)sin(πy). The flute h=.18cos(2πx) yields hx=−.36πsin(2πx), hy=0. Radial dome h=.32exp(−2(x²+y²)) yields hx=−4xh and hy=−4yh. Diagonal ridge h=.2sin(π(x+y)) yields equal derivatives .2πcos(π(x+y)). All fields have finite smooth derivatives over the closed normalized domain. For depth fraction s, scale height and both derivatives by s.

The tangent vectors for the graph z=h_s(x,y) are (1,0,hx_s) and (0,1,hy_s). Their cross product is (−hx_s,−hy_s,1); its norm is at least one and prevents a zero normal. Normalize by the Euclidean norm. For azimuth a and elevation e in radians, L=(cos(a)cos(e), sin(a)cos(e), sin(e)), a unit vector by the identity sin²+cos²=1. The dot N·L is bounded mathematically by [−1,1]; clamp to [0,1] for diffuse. Ambient is .24, diffuse weight .76. The unrounded brightness defines aggregate mean/min/max. Only RGB channels and displayed inspector formatting round values.

## Boundary and invariants

Depth zero makes every gradient exactly zero; the normal is (0,0,1) and shading is .24+.76sin(e) across every field. At overhead elevation90°, a flat plate is fully lit. At horizontal elevation0° it is ambient-only. A negative dot never produces negative brightness. All cell channels lie in 0…255 with a narrower paper-colored range. Input accepts only finite numbers, rounds to integers and clamps azimuth0…359, elevation0…90, depth0…100. Field names must be own members of the finite catalogue. Sample indices are validated as integers in the closed row/column intervals; no outside sample accepts extrapolation. Malformed configuration is rejected before model state changes.

## Independent numerical verification

The oracle expresses the same fields using trigonometric product-to-sum, squared cosine, separated Gaussian factors and angle addition. It approximates derivatives with central differences independently of the runtime analytic formulas. A separate normal oracle crosses finite difference tangent vectors, normalizes explicitly and constructs directional components through complementary zenith angle. It compares 2,160 sampled configuration/coordinate combinations over all fields, nine directions, four elevations, three depths and five coordinates. It also compares derivatives at every one of 1,700 field/sample pairs. Closed-form flat/overhead/ambient cases and sorted-array extrema verify special cases and discrete aggregate semantics. Tolerances allow floating-point arithmetic rather than claim decimal mathematical exactness.

## Scope

No cast shadows or ray intersection: a negative local dot is ambient only, not an occluder test. No viewpoint or directional surface scattering. RGB scaling is illustrative channel math without a linear-light/gamma calibration, physical photometry, measured depth, material texture or real paper. The arithmetic mean treats every discrete sample equally; it is not a continuous surface integral, exposure reading or physical material estimate.
