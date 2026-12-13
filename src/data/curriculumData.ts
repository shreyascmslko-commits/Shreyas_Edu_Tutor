import { SubjectData } from '../types/conceptverse';

export const SUBJECTS_DATA: SubjectData[] = [
  {
    id: 'mathematics',
    name: 'Mathematics',
    shortName: 'Maths',
    tagline: 'Visualise proofs, graphs, geometry, and quantitative reasoning.',
    accentHex: '#0284c7',
    overview:
      'Structured around the CISCE ICSE Classes 9 and 10 Mathematics progression—connecting algebraic fluency, coordinate systems, trigonometry, mensuration, statistics, and probability.',
    syllabusNote:
      'Topics are tagged Class 9 ICSE, Class 10 ICSE, or Enrichment based on standard CISCE scope. Always cross-check current academic-year CISCE circulars.',
    chapters: [
      {
        id: 'math-coord',
        title: 'Coordinate Geometry & Section Formula',
        level: 'Class 10 ICSE',
        summary: 'Locate points on the Cartesian plane, compute distances, midpoints, section ratios, and slopes of lines.',
        subtopics: ['Distance Formula (Class 9 prerequisite)', 'Midpoint & Section Formula', 'Slope / Gradient of a Line', 'Equation of a Straight Line'],
        notes: [
          'Every point P(x, y) is uniquely defined by its signed perpendicular distances from the Y-axis (abscissa x) and X-axis (ordinate y).',
          'The Distance Formula is a direct application of Pythagoras’s theorem on the horizontal run (x₂ − x₁) and vertical rise (y₂ − y₁).',
          'For internal division of segment AB in ratio m : n, the dividing point P uses cross-weighted coordinates: ((mx₂ + nx₁)/(m+n), (my₂ + ny₁)/(m+n)).',
          'Two non-vertical lines are parallel iff m₁ = m₂, and perpendicular iff m₁ × m₂ = −1.',
        ],
        keyTerms: [
          { term: 'Abscissa', definition: 'The x-coordinate representing signed horizontal distance from the Y-axis.' },
          { term: 'Gradient (Slope)', definition: 'm = tan θ = (y₂ − y₁)/(x₂ − x₁), measuring steepness and direction.' },
          { term: 'Collinear Points', definition: 'Three or more points lying on the exact same straight line (equal pairwise slopes).' },
        ],
        formulas: [
          { name: 'Distance Formula', expression: 'd = √[(x₂ − x₁)² + (y₂ − y₁)²]', units: 'coordinate units', conditions: 'Cartesian plane' },
          { name: 'Section Formula (Internal)', expression: 'P = ((mx₂ + nx₁)/(m + n), (my₂ + ny₁)/(m + n))', units: 'coordinates', conditions: 'm, n > 0' },
          { name: 'Slope-Intercept Form', expression: 'y = mx + c', units: 'dimensionless', conditions: 'Non-vertical line; c is y-intercept' },
        ],
        workedExample: {
          problem: 'Find the coordinates of the point dividing A(−2, 3) and B(4, 9) internally in the ratio 1 : 2.',
          steps: [
            'Identify x₁ = −2, y₁ = 3, x₂ = 4, y₂ = 9, m = 1, n = 2.',
            'x = (1 × 4 + 2 × (−2)) / (1 + 2) = (4 − 4) / 3 = 0.',
            'y = (1 × 9 + 2 × 3) / (1 + 2) = (9 + 6) / 3 = 15 / 3 = 5.',
          ],
          finalAnswer: 'P(0, 5)',
        },
        commonMistake: 'Multiplying m with x₁ instead of x₂ in the section formula—remember m always crosses to the farther endpoint B(x₂, y₂).',
        realLifeApplication: 'GPS navigation, robotic arm path planning, and computer graphics interpolation rely on Cartesian distance and section formulas.',
        diagramConcept: {
          title: 'Coordinate Pipeline',
          nodes: ['Two Points A, B', 'Δx, Δy Differences', 'Distance & Slope', 'Line Equation y = mx + c'],
          caption: 'How raw coordinate pairs yield geometric properties.',
        },
        linkedLabId: 'math-coordinate',
      },
      {
        id: 'math-quadratics',
        title: 'Quadratic Equations & Factorisation',
        level: 'Class 10 ICSE',
        summary: 'Solve ax² + bx + c = 0 by factorisation and quadratic formula, and analyse roots using the discriminant.',
        subtopics: ['Algebraic Factorisation (Class 9 base)', 'Standard Form ax² + bx + c = 0', 'Sridharacharya / Quadratic Formula', 'Discriminant & Nature of Roots'],
        notes: [
          'A quadratic equation has degree 2 with leading coefficient a ≠ 0. Its graph y = ax² + bx + c is a smooth parabola.',
          'The discriminant Δ = b² − 4ac immediately reveals whether the parabola crosses the x-axis twice (Δ > 0), touches it once (Δ = 0), or stays above/below it (Δ < 0).',
          'If a > 0 the parabola opens upwards (minimum at vertex x = −b/2a); if a < 0 it opens downwards (maximum at vertex).',
        ],
        keyTerms: [
          { term: 'Discriminant (Δ)', definition: 'b² − 4ac; determines whether roots are real and distinct, real and equal, or imaginary.' },
          { term: 'Zero / Root', definition: 'An x-value satisfying f(x) = 0, corresponding to an x-intercept on the graph.' },
        ],
        formulas: [
          { name: 'Quadratic Formula', expression: 'x = (−b ± √(b² − 4ac)) / (2a)', units: 'real/complex', conditions: 'a ≠ 0' },
          { name: 'Discriminant', expression: 'Δ = b² − 4ac', units: 'dimensionless', conditions: 'Real coefficients a, b, c' },
        ],
        workedExample: {
          problem: 'Determine the nature of roots and solve 2x² − 7x + 3 = 0.',
          steps: [
            'a = 2, b = −7, c = 3.',
            'Δ = (−7)² − 4(2)(3) = 49 − 24 = 25 > 0 (two distinct real rational roots).',
            'x = (7 ± √25) / (2 × 2) = (7 ± 5) / 4 → x = 12/4 = 3 or x = 2/4 = 0.5.',
          ],
          finalAnswer: 'x = 3 or x = 0.5',
        },
        commonMistake: 'Forgetting to divide the entire numerator (−b ± √Δ) by 2a, or dropping the negative sign when substituting negative b.',
        realLifeApplication: 'Projectile trajectories in cricket, bridge suspension arches, and parabolic satellite dishes follow quadratic curves.',
        diagramConcept: {
          title: 'Root Decision Flow',
          nodes: ['Compute Δ = b² − 4ac', 'Δ > 0: 2 Real Roots', 'Δ = 0: 1 Repeated Root', 'Δ < 0: No Real Roots'],
          caption: 'Instant classification of quadratic equations before solving.',
        },
        linkedLabId: 'math-graph',
      },
      {
        id: 'math-trig',
        title: 'Trigonometrical Ratios & Identities',
        level: 'Class 9 ICSE',
        summary: 'Explore sine, cosine, tangent ratios in right-angled triangles, standard angles, and foundational identities.',
        subtopics: ['Right-Triangle Ratios', 'Standard Angles (0°, 30°, 45°, 60°, 90°)', 'Complementary Angles', 'Pythagorean Identities (Class 10 extension)'],
        notes: [
          'Trigonometric ratios depend ONLY on the acute angle θ, never on the overall scale of the right-angled triangle (by AA similarity).',
          'sin θ = Opposite / Hypotenuse, cos θ = Adjacent / Hypotenuse, tan θ = Opposite / Adjacent = sin θ / cos θ.',
          'Because Opposite² + Adjacent² = Hypotenuse², dividing through by Hypotenuse² proves sin²θ + cos²θ = 1 for every angle θ.',
        ],
        keyTerms: [
          { term: 'Hypotenuse', definition: 'The longest side of a right-angled triangle, directly opposite the 90° angle.' },
          { term: 'Angle of Elevation', definition: 'Angle formed above the horizontal line of sight when looking up at an object.' },
        ],
        formulas: [
          { name: 'Fundamental Identity', expression: 'sin²θ + cos²θ = 1', units: 'dimensionless', conditions: 'All real angles θ' },
          { name: 'Tangent Identity', expression: '1 + tan²θ = sec²θ', units: 'dimensionless', conditions: 'θ ≠ 90°' },
        ],
        workedExample: {
          problem: 'A ladder leans against a wall making a 60° angle with the ground. If its foot is 3 m from the wall, find the ladder’s length.',
          steps: [
            'Adjacent side = 3 m, angle θ = 60°, ladder length = Hypotenuse H.',
            'cos 60° = Adjacent / H ⇒ 0.5 = 3 / H.',
            'H = 3 / 0.5 = 6 m.',
          ],
          finalAnswer: 'Length of ladder = 6 m',
        },
        commonMistake: 'Mixing up Opposite and Adjacent sides when the reference angle switches from the base angle to the top angle.',
        realLifeApplication: 'Surveying mountain heights, solar panel tilt angles, and astronomical parallax measurements.',
        diagramConcept: {
          title: 'SOH-CAH-TOA Structure',
          nodes: ['Reference Angle θ', 'Identify Opposite & Adjacent', 'Compute Ratio', 'Verify sin²θ + cos²θ = 1'],
          caption: 'Systematic way to avoid swapping triangle sides.',
        },
        linkedLabId: 'math-trig',
      },
      {
        id: 'math-mensuration',
        title: 'Mensuration, Commercial Maths & Statistics',
        level: 'Class 10 ICSE',
        summary: 'Surface areas and volumes of cylinders, cones, spheres; compound interest; mean, median, mode, and probability.',
        subtopics: ['Cylinder, Cone & Sphere', 'Compound Interest (Class 9)', 'Mean, Median, Mode & Ogive', 'Empirical & Theoretical Probability'],
        notes: [
          'When a solid metallic object is melted and recast into another shape, its total VOLUME remains conserved (neglecting wastage), while surface area changes.',
          'Compound Interest grows exponentially: A = P(1 + r/100)ⁿ when compounded annually.',
          'Probability of an event E always satisfies 0 ≤ P(E) ≤ 1, with P(E) + P(not E) = 1.',
        ],
        keyTerms: [
          { term: 'Slant Height (l)', definition: 'Distance along the lateral edge of a right circular cone: l = √(r² + h²).' },
          { term: 'Median', definition: 'Middle observation after arranging data in ascending or descending order.' },
        ],
        formulas: [
          { name: 'Cone Volume', expression: 'V = ⅓πr²h', units: 'cm³ or m³', conditions: 'Right circular cone' },
          { name: 'Sphere Surface Area', expression: 'S = 4πr²', units: 'cm² or m²', conditions: 'Solid/hollow sphere radius r' },
          { name: 'Compound Amount', expression: 'A = P(1 + r/100)ⁿ', units: 'currency', conditions: 'Annual compounding' },
        ],
        workedExample: {
          problem: 'Find the volume and curved surface area of a cone with radius 6 cm and height 8 cm (use π ≈ 3.1416).',
          steps: [
            'Slant height l = √(6² + 8²) = √(36 + 64) = √100 = 10 cm.',
            'CSA = πrl = 3.1416 × 6 × 10 = 188.50 cm².',
            'Volume = ⅓πr²h = ⅓ × 3.1416 × 36 × 8 = 301.59 cm³.',
          ],
          finalAnswer: 'CSA = 188.50 cm², Volume = 301.59 cm³',
        },
        commonMistake: 'Using diameter instead of radius r in πr²h, or confusing Total Surface Area of a hemisphere (3πr²) with its Curved Surface Area (2πr²).',
        realLifeApplication: 'Packaging design, water tank capacity engineering, banking interest projections, and weather risk forecasting.',
        diagramConcept: {
          title: '3D Solid Relationships',
          nodes: ['Radius r & Height h', 'Slant Height l = √(r²+h²)', 'CSA vs TSA', 'Volume Conservation'],
          caption: 'Key transitions when solving ICSE mensuration problems.',
        },
        linkedLabId: 'math-mensuration',
      },
    ],
  },
  {
    id: 'physics',
    name: 'Physics',
    shortName: 'Physics',
    tagline: 'Test laws of motion, light, sound, heat, and electricity interactively.',
    accentHex: '#0ea5e9',
    overview:
      'Builds intuition for ICSE Classes 9 and 10 Physics: kinematics, Newton’s laws, optics (reflection, mirrors, refraction, lenses), calorimetry, sound waves, current electricity, and electromagnetism.',
    syllabusNote: 'Follows SI units and the New Cartesian Sign Convention used in CISCE ICSE Physics.',
    chapters: [
      {
        id: 'phys-optics',
        title: 'Reflection, Spherical Mirrors & Refraction',
        level: 'Class 9 ICSE',
        summary: 'Master plane and spherical mirror image formation, Snell’s law of refraction, refractive index, and lenses (Class 10 extension).',
        subtopics: ['Plane Mirror Reflection', 'Concave & Convex Mirrors', 'Snell’s Law & TIR (Class 10)', 'Thin Convex & Concave Lenses (Class 10)'],
        notes: [
          'Laws of Reflection: (1) Incident ray, reflected ray, and normal at the point of incidence lie in the same plane. (2) ∠i = ∠r.',
          'New Cartesian Sign Convention: distances measured in the direction of incident light are positive; opposite to incident light are negative (so object distance u is always negative for real objects).',
          'When light travels from an optically denser medium (higher n₁) to a rarer medium (lower n₂) at an angle greater than the critical angle θc = arcsin(n₂/n₁), Total Internal Reflection occurs.',
        ],
        keyTerms: [
          { term: 'Principal Focus (F)', definition: 'Point on the principal axis where rays parallel to the axis converge (or appear to diverge from).' },
          { term: 'Refractive Index (n)', definition: 'Ratio of speed of light in vacuum c to speed in medium v: n = c / v.' },
        ],
        formulas: [
          { name: 'Mirror Formula', expression: '1/v + 1/u = 1/f', units: 'cm⁻¹ or m⁻¹', conditions: 'Paraxial rays, Cartesian sign convention' },
          { name: 'Lens Formula', expression: '1/v − 1/u = 1/f', units: 'cm⁻¹ or m⁻¹', conditions: 'Thin lens in air' },
          { name: 'Snell’s Law', expression: 'n₁ sin i = n₂ sin r', units: 'dimensionless', conditions: 'Monochromatic ray across smooth boundary' },
        ],
        workedExample: {
          problem: 'An object is placed 30 cm in front of a concave mirror of focal length 10 cm. Find the image position and magnification.',
          steps: [
            'By sign convention: u = −30 cm, f = −10 cm.',
            '1/v = 1/f − 1/u = 1/(−10) − 1/(−30) = −3/30 + 1/30 = −2/30 = −1/15.',
            'Therefore v = −15 cm (real image, 15 cm in front of mirror).',
            'Magnification m = −v/u = −(−15)/(−30) = −0.5 (real, inverted, diminished).',
          ],
          finalAnswer: 'v = −15 cm, m = −0.5 (Real, Inverted, Diminished)',
        },
        commonMistake: 'Forgetting the minus sign on focal length f for concave mirrors or concave lenses, or swapping + and − between mirror and lens equations.',
        realLifeApplication: 'Fibre-optic internet cables (TIR), vehicle rear-view convex mirrors, dental concave mirrors, and camera/eyeglass lenses.',
        diagramConcept: {
          title: 'Ray Tracing Sequence',
          nodes: ['Draw Principal Axis, P, F, C', 'Ray 1: Parallel → Through F', 'Ray 2: Through C → Retraces', 'Intersection = Image Position'],
          caption: 'Two standard principal rays uniquely determine any mirror or lens image.',
        },
        linkedLabId: 'phys-spherical-mirror',
      },
      {
        id: 'phys-electricity',
        title: 'Current Electricity, Circuits & Electromagnetism',
        level: 'Class 10 ICSE',
        summary: 'Apply Ohm’s law, series and parallel resistor networks, electrical power, household safety, and electromagnetic induction.',
        subtopics: ['Ohm’s Law & V-I Graphs', 'Series & Parallel Resistors', 'EMF & Internal Resistance', 'Electrical Power & Fuse Safety'],
        notes: [
          'Ohm’s Law states that current I through a metallic conductor is directly proportional to potential difference V across its ends, provided temperature and physical conditions remain constant.',
          'In Series: same current flows through each resistor, voltage splits, and Rs = R₁ + R₂.',
          'In Parallel: same voltage exists across each branch, current splits inversely to resistance, and 1/Rp = 1/R₁ + 1/R₂ (always smaller than the smallest branch resistor).',
        ],
        keyTerms: [
          { term: 'Potential Difference (V)', definition: 'Work done per unit positive charge moved between two points (1 V = 1 J/C).' },
          { term: 'Ohmic Conductor', definition: 'Material obeying V = IR with a straight-line V–I graph through the origin.' },
        ],
        formulas: [
          { name: 'Ohm’s Law', expression: 'V = I × R', units: 'V, A, Ω', conditions: 'Constant temperature' },
          { name: 'Electrical Power', expression: 'P = V × I = I²R = V²/R', units: 'Watt (W)', conditions: 'DC or resistive AC circuit' },
          { name: 'Parallel Resistance', expression: 'Rp = (R₁R₂)/(R₁ + R₂)', units: 'Ohm (Ω)', conditions: 'Two parallel branches' },
        ],
        workedExample: {
          problem: 'Two resistors of 6 Ω and 3 Ω are connected in parallel across a 12 V battery. Find equivalent resistance and total current.',
          steps: [
            'Rp = (6 × 3) / (6 + 3) = 18 / 9 = 2 Ω.',
            'Total current I = V / Rp = 12 / 2 = 6 A.',
            'Branch currents: I₁ = 12/6 = 2 A, I₂ = 12/3 = 4 A (Check: 2 + 4 = 6 A).',
          ],
          finalAnswer: 'Rp = 2 Ω, Total Current = 6 A',
        },
        commonMistake: 'Writing 1/Rp = 1/6 + 1/3 = 1/2 and forgetting to invert the fraction to obtain Rp = 2 Ω.',
        realLifeApplication: 'Household wiring uses parallel circuits so every appliance gets full mains voltage and operates independently.',
        diagramConcept: {
          title: 'Circuit Analysis Loop',
          nodes: ['Check Switch Closed', 'Find Req (Series/Parallel)', 'Compute I = V / Req', 'Calculate Branch V & Power'],
          caption: 'Deterministic step-by-step circuit solving.',
        },
        linkedLabId: 'phys-circuit',
      },
      {
        id: 'phys-motion-heat-sound',
        title: 'Motion, Sound Waves & Calorimetry',
        level: 'Class 9 ICSE',
        summary: 'Analyse kinematic graphs, longitudinal sound wave properties, and heat exchange via the Principle of Mixtures (Class 10).',
        subtopics: ['Equations of Uniformly Accelerated Motion', 'Distance-Time & Velocity-Time Graphs', 'Sound Frequency, Wavelength & Pitch', 'Calorimetry & Specific Heat (Class 10)'],
        notes: [
          'The slope of a displacement-time graph equals velocity; the slope of a velocity-time graph equals acceleration, and the area under a velocity-time graph equals displacement.',
          'Sound is a mechanical longitudinal wave requiring a material medium. Speed v = fλ; sound travels fastest in solids, slower in liquids, and slowest in gases.',
          'Calorimetry Principle of Mixtures: in an insulated system with no change of state, Heat lost by hot body = Heat gained by cold body.',
        ],
        keyTerms: [
          { term: 'Specific Heat Capacity (c)', definition: 'Heat required to raise the temperature of 1 kg of a substance by 1 K (Water: 4200 J kg⁻¹ K⁻¹).' },
          { term: 'Wavelength (λ)', definition: 'Distance between two consecutive compressions or rarefactions in a sound wave.' },
        ],
        formulas: [
          { name: 'Second Equation of Motion', expression: 's = ut + ½at²', units: 'm', conditions: 'Constant acceleration a' },
          { name: 'Wave Equation', expression: 'v = f × λ', units: 'm/s, Hz, m', conditions: 'Uniform medium' },
          { name: 'Heat Transfer', expression: 'Q = m × c × ΔT', units: 'Joule (J)', conditions: 'No phase change' },
        ],
        workedExample: {
          problem: 'A sound wave of frequency 686 Hz travels in air at 343 m/s. Find its wavelength.',
          steps: [
            'Given v = 343 m/s, f = 686 Hz.',
            'λ = v / f = 343 / 686 = 0.5 m.',
          ],
          finalAnswer: 'λ = 0.5 m (50 cm)',
        },
        commonMistake: 'Confusing frequency (set by the source) with wave speed (set by the medium): when sound enters water, speed and wavelength rise, while frequency stays constant.',
        realLifeApplication: 'Car braking distance safety, SONAR seabed mapping, ultrasound diagnostics, and water-cooled engines leveraging water’s high specific heat.',
        diagramConcept: {
          title: 'Energy & Wave Coupling',
          nodes: ['Source Vibration (f)', 'Medium Elasticity (v)', 'Wavelength λ = v/f', 'Energy Transfer'],
          caption: 'How wave parameters interlock.',
        },
        linkedLabId: 'phys-motion',
      },
    ],
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    shortName: 'Chemistry',
    tagline: 'Explore atoms, periodic trends, balanced equations, gas laws, and electrolysis.',
    accentHex: '#10b981',
    overview:
      'Covers ICSE Classes 9 and 10 Chemistry with rigorous balanced equations, observations, Bohr shell models, periodic trends, gas laws, acids/bases/salts, electrolysis, metallurgy, and organic chemistry.',
    syllabusNote: 'All chemical simulations include clear safety disclaimers and clearly distinguish conceptual models from benchtop lab procedures.',
    chapters: [
      {
        id: 'chem-atomic',
        title: 'Atomic Structure & Periodic Classification',
        level: 'Class 9 ICSE',
        summary: 'Understand protons, neutrons, electrons, Bohr shell arrangements (Z = 1–20), isotopes, and periodic trends (Class 10).',
        subtopics: ['Subatomic Particles & Mass Number', 'Bohr 2,8,8,2 Shell Filling', 'Valency & Ion Formation', 'Periodic Trends Across Periods & Down Groups (Class 10)'],
        notes: [
          'Atomic number Z equals the number of protons (unique element identity). Mass number A = protons + neutrons.',
          'For the first 20 elements in ICSE Chemistry, electrons fill K, L, M, N shells in the simplified Bohr pattern 2, 8, 8, 2 (outermost shell holds at most 8 electrons).',
          'Across a Period (left → right): nuclear charge increases while shell count stays constant, so atomic radius decreases and electronegativity increases.',
          'Down a Group (top → bottom): new electron shells are added, so atomic radius increases and metallic character increases.',
        ],
        keyTerms: [
          { term: 'Isotopes', definition: 'Atoms of the same element having the same atomic number Z but different mass numbers A (different neutrons).' },
          { term: 'Electronegativity', definition: 'Tendency of an atom in a covalent molecule to attract the shared electron pair toward itself.' },
        ],
        formulas: [
          { name: 'Mass Number', expression: 'A = Z + N (protons + neutrons)', units: 'atomic mass units (u)', conditions: 'Nucleon count' },
          { name: 'Max Shell Electrons', expression: 'Max = 2n²', units: 'electrons', conditions: 'Principal shell n (Bohr rule; octet cap in valence shell)' },
        ],
        workedExample: {
          problem: 'An atom has 17 protons, 18 neutrons, and 18 electrons. Identify the species, mass number, and charge.',
          steps: [
            'Z = 17 identifies Chlorine (Cl).',
            'Mass number A = 17 + 18 = 35.',
            'Net charge = p − e = 17 − 18 = −1 → Chloride anion (Cl⁻) with stable octet (2, 8, 8).',
          ],
          finalAnswer: '³⁵₁₇Cl⁻ (Chloride ion)',
        },
        commonMistake: 'Thinking that gaining an electron gives a positive charge—electrons are negatively charged, so gaining 1 electron produces a −1 anion.',
        realLifeApplication: 'Semiconductor doping (silicon), medical radioisotopes, and lithium-ion battery chemistry.',
        diagramConcept: {
          title: 'Periodic Trend Compass',
          nodes: ['Across Period → Radius ↓', 'Across Period → Ionisation Energy ↑', 'Down Group ↓ Shells ↑', 'Down Group ↓ Metallic Character ↑'],
          caption: 'Predict element behaviour directly from group and period.',
        },
        linkedLabId: 'chem-atom',
      },
      {
        id: 'chem-equations-gas',
        title: 'Chemical Equations, Gas Laws & Separation',
        level: 'Class 9 ICSE',
        summary: 'Balance equations by conservation of atoms, model Boyle’s and Charles’s laws, and master physical separation methods.',
        subtopics: ['Conservation of Mass & Balancing', 'Boyle’s Law & Charles’s Law', 'Kelvin Absolute Temperature Scale', 'Distillation, Crystallisation & Chromatography'],
        notes: [
          'In balancing chemical equations, you may ONLY change stoichiometric coefficients in front of formulas—never alter chemical subscripts.',
          'Boyle’s Law: P₁V₁ = P₂V₂ at constant temperature and fixed mass of dry gas.',
          'Charles’s Law: V₁/T₁ = V₂/T₂ at constant pressure, where T MUST be in Kelvin: T(K) = t(°C) + 273.15.',
          'Paper chromatography separates dissolved pigments by differential solubility and adsorption; Retention factor Rf = distance moved by solute / distance moved by solvent front.',
        ],
        keyTerms: [
          { term: 'Absolute Zero', definition: '0 K (−273.15 °C), the theoretical temperature at which ideal gas volume extrapolates to zero.' },
          { term: 'Retention Factor (Rf)', definition: 'Dimensionless ratio (0 to 1) characteristic of a compound in a given chromatography solvent.' },
        ],
        formulas: [
          { name: 'Combined Gas Law', expression: '(P₁V₁)/T₁ = (P₂V₂)/T₂', units: 'P: atm, V: L, T: K', conditions: 'Fixed mass of ideal gas; T in Kelvin' },
          { name: 'Chromatography Rf', expression: 'Rf = d_solute / d_solvent', units: 'dimensionless', conditions: 'Same baseline and solvent front' },
        ],
        workedExample: {
          problem: 'A dry gas occupies 4.0 L at 2.0 atm and 27°C. What volume will it occupy at 1.0 atm if temperature remains constant?',
          steps: [
            'Temperature is constant → apply Boyle’s Law: P₁V₁ = P₂V₂.',
            '2.0 × 4.0 = 1.0 × V₂.',
            'V₂ = 8.0 L.',
          ],
          finalAnswer: 'V₂ = 8.0 L',
        },
        commonMistake: 'Plugging Celsius directly into Charles’s Law instead of converting to Kelvin first.',
        realLifeApplication: 'Scuba diving pressure safety, weather balloons expanding at high altitude, and forensic ink analysis.',
        diagramConcept: {
          title: 'Gas Law Selector',
          nodes: ['Check Constant Variable', 'Constant T → Boyle (P₁V₁=P₂V₂)', 'Constant P → Charles (V₁/T₁=V₂/T₂)', 'All Vary → Combined Gas Law'],
          caption: 'Always convert °C to K before solving.',
        },
        linkedLabId: 'chem-balance',
      },
      {
        id: 'chem-electrolysis',
        title: 'Electrolysis, Acids, Bases & Organic Chemistry',
        level: 'Class 10 ICSE',
        summary: 'Study selective ion discharge during electrolysis, pH and salts, and homologous series in organic chemistry.',
        subtopics: ['Electrolytes & Selective Discharge', 'Electrolysis of Acidified Water & Brine', 'Acids, Bases, Salts & pH', 'Alkanes, Alkenes, Alkynes & Functional Groups'],
        notes: [
          'Cathode is the negative electrode (attracts cations → Reduction: gain of electrons). Anode is the positive electrode (attracts anions → Oxidation: loss of electrons). Mnemonic: RED CAT, AN OX.',
          'During electrolysis of acidified water with platinum electrodes, 2 volumes of H₂ collect at the cathode for every 1 volume of O₂ at the anode.',
          'Alkanes (CₙH₂ₙ₊₂) undergo substitution; alkenes (CₙH₂ₙ) and alkynes (CₙH₂ₙ₋₂) undergo addition reactions and decolourise reddish-brown bromine water.',
        ],
        keyTerms: [
          { term: 'Electrolyte', definition: 'Compound that conducts electricity in molten or aqueous state accompanied by chemical decomposition.' },
          { term: 'Homologous Series', definition: 'Family of organic compounds with same general formula, functional group, and successive −CH₂− difference.' },
        ],
        formulas: [
          { name: 'Electrolysis of Water', expression: '2H₂O(l) → 2H₂(g) + O₂(g)', units: '2 : 1 volume ratio', conditions: 'DC supply, dilute H₂SO₄, Pt electrodes' },
          { name: 'Alkane General Formula', expression: 'CₙH₂ₙ₊₂', units: 'n = 1, 2, 3...', conditions: 'Saturated acyclic hydrocarbon' },
        ],
        workedExample: {
          problem: 'If 24 mL of hydrogen gas is collected at the cathode during electrolysis of acidified water, how much oxygen collects at the anode?',
          steps: [
            'From 2H₂O → 2H₂ + O₂, the molar and volumetric ratio H₂ : O₂ is 2 : 1.',
            'Volume of O₂ = 24 mL / 2 = 12 mL.',
          ],
          finalAnswer: '12 mL of Oxygen gas at the anode',
        },
        commonMistake: 'Swapping which electrode produces hydrogen: H⁺ ions are positively charged, so they always migrate to the NEGATIVE cathode.',
        realLifeApplication: 'Green hydrogen production, electroplating steel against rust, and industrial chlor-alkali manufacturing.',
        diagramConcept: {
          title: 'Ion Migration Map',
          nodes: ['DC Power Supply', 'Cations (+) → Cathode (−) [Reduction]', 'Anions (−) → Anode (+) [Oxidation]', 'Gas / Metal Deposit'],
          caption: 'RED CAT (Reduction at Cathode), AN OX (Oxidation at Anode).',
        },
        linkedLabId: 'chem-electrolysis',
      },
    ],
  },
  {
    id: 'biology',
    name: 'Biology',
    shortName: 'Biology',
    tagline: 'Inspect living cells, plant physiology, human organ systems, and homeostasis.',
    accentHex: '#14b8a6',
    overview:
      'Designed around ICSE Classes 9 and 10 Biology—uniting cell ultra-structure, plant photosynthesis and respiration, human skin and thermoregulation, circulation, excretion, and nervous control.',
    syllabusNote: 'Uses accurate biological terminology and original interactive SVG diagrams rather than copyrighted textbook scans.',
    chapters: [
      {
        id: 'bio-cell',
        title: 'Cell Biology & Microscopy',
        level: 'Class 9 ICSE',
        summary: 'Compare plant and animal cells, master organelle functions, and compute compound microscope magnification.',
        subtopics: ['Plant vs Animal Cell Architecture', 'Cell Organelles & ATP', 'Cell Division: Mitosis & Meiosis (Class 10)', 'Compound Light Microscopy'],
        notes: [
          'Plant cells possess a rigid cellulose cell wall, plastids (chloroplasts), and a large central vacuole, whereas animal cells possess centrosomes with centrioles and lack cell walls.',
          'Mitochondria have folded inner cristae that increase surface area for aerobic respiration and ATP synthesis.',
          'Total magnification of a compound microscope = Eyepiece magnification × Objective lens magnification.',
        ],
        keyTerms: [
          { term: 'Semi-permeable Membrane', definition: 'Plasma membrane that allows solvent molecules and selected solutes to pass while restricting others.' },
          { term: 'Turgidity', definition: 'Swollen, firm state of a plant cell when water enters the vacuole by endosmosis.' },
        ],
        formulas: [
          { name: 'Microscope Magnification', expression: 'M_total = M_eyepiece × M_objective', units: '× (times)', conditions: 'Compound light microscope' },
        ],
        workedExample: {
          problem: 'A student observes an onion peel using a 10× eyepiece and a 40× high-power objective lens. Find total magnification.',
          steps: [
            'M_eyepiece = 10×, M_objective = 40×.',
            'M_total = 10 × 40 = 400×.',
          ],
          finalAnswer: '400× total magnification',
        },
        commonMistake: 'Adding eyepiece and objective powers (10 + 40 = 50×) instead of multiplying them (10 × 40 = 400×).',
        realLifeApplication: 'Clinical pathology blood smears, plant genetics, and antibiotic targeting of bacterial cell walls.',
        diagramConcept: {
          title: 'Cellular Division of Labour',
          nodes: ['Nucleus (DNA Control)', 'ER & Ribosomes (Synthesis)', 'Golgi (Packaging)', 'Mitochondria (ATP Energy)'],
          caption: 'How organelles collaborate inside a living eukaryotic cell.',
        },
        linkedLabId: 'bio-cell',
      },
      {
        id: 'bio-photosynthesis',
        title: 'Photosynthesis & Plant Respiration',
        level: 'Class 10 ICSE',
        summary: 'Explore light-dependent and dark phases of photosynthesis, limiting factors, stomatal regulation, and cellular respiration.',
        subtopics: ['Chloroplast Structure (Grana & Stroma)', 'Light Reaction & Calvin Cycle', 'Blackman’s Limiting Factors', 'Respiration vs Photosynthesis'],
        notes: [
          'Overall balanced equation: 6CO₂ + 12H₂O —(Light, Chlorophyll)→ C₆H₁₂O₆ + 6H₂O + 6O₂.',
          'Light-dependent reactions occur in thylakoid grana (photolysis of water releases O₂, produces ATP and NADPH). Light-independent Calvin cycle occurs in the stroma (fixes CO₂ into glucose).',
          'Temperatures above ~40–42°C denature photosynthetic enzymes (like RuBisCO), causing photosynthesis rate to plummet sharply.',
        ],
        keyTerms: [
          { term: 'Photolysis', definition: 'Splitting of water molecules into hydrogen ions, electrons, and O₂ using light energy absorbed by chlorophyll.' },
          { term: 'Compensation Point', definition: 'Light intensity at which rate of photosynthesis equals rate of respiration (net gas exchange = 0).' },
        ],
        formulas: [
          { name: 'Photosynthesis', expression: '6CO₂ + 12H₂O → C₆H₁₂O₆ + 6H₂O + 6O₂', units: 'molar balance', conditions: 'Sunlight + Chlorophyll' },
          { name: 'Aerobic Respiration', expression: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + 38 ATP', units: 'energy yield', conditions: 'Living cells (mitochondria)' },
        ],
        workedExample: {
          problem: 'Why does a potted plant kept in bright light stop increasing its O₂ bubble rate even when CO₂ is doubled at 46°C?',
          steps: [
            'At 46°C, thermal energy breaks hydrogen bonds maintaining the 3D active site of photosynthetic enzymes.',
            'Denatured enzymes cannot catalyse carbon fixation regardless of excess light or CO₂.',
          ],
          finalAnswer: 'High-temperature enzyme denaturation becomes the overriding limiting factor.',
        },
        commonMistake: 'Thinking plants only respire at night—plants respire 24 hours a day, but daytime photosynthesis outpaces respiration.',
        realLifeApplication: 'Controlled greenhouse agriculture, vertical farming LED spectrum tuning, and global carbon-cycle modelling.',
        diagramConcept: {
          title: 'Two-Stage Chloroplast Flow',
          nodes: ['Light + H₂O → Grana', 'Photolysis → O₂ + ATP/NADPH', 'Stroma + CO₂', 'Glucose Synthesis'],
          caption: 'Direct link between light capture and carbon fixation.',
        },
        linkedLabId: 'bio-photosynthesis',
      },
      {
        id: 'bio-human',
        title: 'Human Skin & Body Systems',
        level: 'Class 9 ICSE',
        summary: 'Examine skin structure, thermoregulation, double circulation, nephron excretion, and reflex arcs (Class 10 extension).',
        subtopics: ['Epidermis, Dermis & Sweat Glands (Class 9)', 'Vasodilation & Vasoconstriction', 'Double Circulation (Class 10)', 'Excretory & Nervous Systems (Class 10)'],
        notes: [
          'Human skin consists of the outer Epidermis (cornified, granular, Malpighian layers) and deeper Dermis (sweat glands, sebaceous glands, hair follicles, sensory receptors, capillaries).',
          'In hot weather, dermal arterioles dilate (vasodilation) bringing warm blood near the surface while sweat evaporates to remove latent heat.',
          'Humans have double circulation: pulmonary circuit (heart → lungs → heart) and systemic circuit (heart → body → heart), preventing oxygenated and deoxygenated blood from mixing.',
        ],
        keyTerms: [
          { term: 'Homeostasis', definition: 'Maintenance of a stable internal body environment (such as core temperature ~37°C).' },
          { term: 'Reflex Arc', definition: 'Receptor → Sensory neuron → Spinal cord interneuron → Motor neuron → Effector.' },
        ],
        formulas: [
          { name: 'Cardiac Output (Enrichment)', expression: 'CO = Heart Rate × Stroke Volume', units: 'mL/min', conditions: 'Resting adult ~5 L/min' },
        ],
        workedExample: {
          problem: 'Explain two physiological responses of human skin when stepping into cold winter air (8°C).',
          steps: [
            '1. Vasoconstriction narrows dermal arterioles, reducing warm blood flow near the surface and conserving core heat.',
            '2. Sweat secretion drops to a minimum and arrector pili muscles contract.',
          ],
          finalAnswer: 'Vasoconstriction and reduced sweating conserve body heat.',
        },
        commonMistake: 'Confusing sweat glands (thermoregulation & watery excretion) with sebaceous glands (oily sebum secretion for skin lubrication).',
        realLifeApplication: 'Athletic hydration planning, wearable heart-rate pulse oximetry, and clinical dialysis machines mimicking nephron filtration.',
        diagramConcept: {
          title: 'Thermoregulation Feedback',
          nodes: ['Hypothalamus Detects Rise', 'Vasodilation + Sweat', 'Evaporative Cooling', 'Core Temp Returns to 37°C'],
          caption: 'Negative feedback keeps internal temperature steady.',
        },
        linkedLabId: 'bio-skin',
      },
    ],
  },
  {
    id: 'english_language',
    name: 'English Language',
    shortName: 'Eng Lang',
    tagline: 'Master ICSE Paper 1 grammar, sentence transformation, formal writing, and comprehension.',
    accentHex: '#8b5cf6',
    overview:
      'Sharpens precision in ICSE English Paper 1: tenses, prepositions, synthesis of sentences, active/passive voice, direct/indirect speech, argumentative & narrative essays, formal letters, notices, emails, and précis.',
    syllabusNote: 'Aligns with ICSE Paper 1 format for Notices, Emails, Functional Grammar, and Composition.',
    chapters: [
      {
        id: 'eng-lang-grammar',
        title: 'Sentence Transformation, Voice & Reported Speech',
        level: 'Class 10 ICSE',
        summary: 'Transform sentences without altering meaning using conjunctions, conditionals, degrees of comparison, voice, and speech rules.',
        subtopics: ['No sooner...than / Hardly...when', 'Too...to / So...that', 'Active & Passive Voice', 'Direct & Indirect Speech'],
        notes: [
          'Always preserve exact tense and meaning during transformation. "No sooner did the bell ring than the students stood up" (never use "when" with "No sooner").',
          '"Hardly / Scarcely" pairs strictly with "when" (never "than"): "Hardly had the train departed when it began to rain."',
          'In Indirect Speech, when the reporting verb is in the past tense, shift present → past, past simple → past perfect, will → would, and adjust time markers (today → that day, tomorrow → the next day).',
        ],
        keyTerms: [
          { term: 'Inversion', definition: 'Placing the auxiliary verb before the subject after negative adverbials ("Never have I seen...").' },
          { term: 'Synthesis', definition: 'Joining two or more simple sentences without using "and", "but", or "so".' },
        ],
        formulas: [
          { name: 'No Sooner Pattern', expression: 'No sooner + did/had + Subject + Verb + than + Clause 2', units: 'grammar pattern', conditions: 'Immediate sequence of two past actions' },
          { name: 'Too...to Conversion', expression: 'too + adj + to + V1  ⇔  so + adj + that + Subj + cannot/could not + V1', units: 'grammar pattern', conditions: 'Match present/past tense' },
        ],
        workedExample: {
          problem: 'Rewrite using "No sooner": As soon as the chief guest arrived, the orchestra began playing.',
          steps: [
            'Identify the past tense verb "arrived" → invert with "did" + base verb "arrive".',
            'Replace comma with "than".',
          ],
          finalAnswer: 'No sooner did the chief guest arrive than the orchestra began playing.',
        },
        commonMistake: 'Writing "No sooner did the guest arrived..." (using past form after "did") or using "then" instead of "than".',
        realLifeApplication: 'Clear technical documentation, persuasive essays, debate rebuttals, and editorial precision.',
        diagramConcept: {
          title: 'Transformation Checklist',
          nodes: ['Identify Original Tense', 'Apply Structural Rule', 'Verify Inversion / Connector', 'Confirm Meaning Unchanged'],
          caption: 'Four checks that prevent 90% of ICSE grammar mark deductions.',
        },
      },
      {
        id: 'eng-lang-writing',
        title: 'Notice, Email, Formal Letter & Composition Architecture',
        level: 'Class 9 ICSE',
        summary: 'Structure high-scoring ICSE notices, formal emails, letters, and structured essays with crisp clarity.',
        subtopics: ['ICSE Notice Box Format (5 essentials)', 'ICSE Formal Email Format', 'Formal & Informal Letters', 'Essay Planning & Précis Writing'],
        notes: [
          'An ICSE Notice requires 5 scored elements: (1) Catchy Heading/Title, (2) Event Name, (3) Date, (4) Time, (5) Venue + target audience and clear call to action.',
          'An ICSE Email connects directly to the Notice topic and includes: valid plausible To address, concise Subject line, Salutation, Opening sentence, Body details, Subscription ("Yours faithfully"), and Name/Designation.',
          'In 50-word Précis writing, draw a 5×10 grid, eliminate examples/adjectives/repetitions, and never exceed the word limit.',
        ],
        keyTerms: [
          { term: 'Thesis Statement', definition: 'Clear central stance in an argumentative essay stating either "For" or "Against" unequivocally.' },
          { term: 'Cohesion', definition: 'Logical flow between paragraphs using signposts and unified topic sentences.' },
        ],
        formulas: [
          { name: 'ICSE Notice Rule', expression: 'Title + Event + Date + Time + Venue + Audience', units: '5-mark rubric', conditions: 'Concise, third-person clarity' },
        ],
        workedExample: {
          problem: 'Draft the key header fields for an ICSE Science Exhibition Notice.',
          steps: [
            'Catchy Title: INNOVATE 2026: INTER-SCHOOL SCIENCE EXPO',
            'Event: Annual Science & Robotics Exhibition',
            'Date: 18th November 2026 | Time: 9:00 a.m. to 2:00 p.m. | Venue: Main Auditorium, City Campus.',
          ],
          finalAnswer: 'All 5 rubric elements clearly displayed with registration deadline.',
        },
        commonMistake: 'Forgetting to align the Date, Time, and Venue between the Notice and its paired Email.',
        realLifeApplication: 'Event organising, club communications, scholarship applications, and clear professional correspondence.',
        diagramConcept: {
          title: 'Essay Architecture',
          nodes: ['Hook + Clear Stance', 'Body 1: Core Evidence', 'Body 2: Counterpoint + Rebuttal', 'Synthesising Conclusion'],
          caption: 'A disciplined 4-paragraph blueprint for timed compositions.',
        },
      },
    ],
  },
  {
    id: 'english_literature',
    name: 'English Literature',
    shortName: 'Eng Lit',
    tagline: 'Analyse drama, poetry, and short prose with literary devices and textual evidence.',
    accentHex: '#f59e0b',
    overview:
      'Develops analytical literature skills for ICSE Paper 2: dramatic irony, character arcs, poetic imagery, thematic synthesis, and structured context-based answers—without reproducing copyrighted full texts.',
    syllabusNote: 'Original analytical frameworks, device guides, and practice prompts. No copyrighted chapters or scripts are reproduced.',
    chapters: [
      {
        id: 'eng-lit-drama',
        title: 'Shakespearean Drama & Character Study',
        level: 'Class 10 ICSE',
        summary: 'Analyse rhetoric, soliloquies, dramatic irony, foil characters, and moral tension in classical tragic drama (e.g. Julius Caesar).',
        subtopics: ['Rhetorical Devices: Ethos, Pathos, Logos', 'Soliloquy vs Aside', 'Tragic Flaw (Hamartia)', 'Context-Based Answer Technique'],
        notes: [
          'Compare rhetorical strategies carefully: logical appeal to civic duty versus emotional appeal using concrete imagery, pauses, and verbal irony.',
          'Dramatic irony occurs when the audience knows crucial truth (such as a looming betrayal or mistaken belief) that characters on stage do not yet realise.',
          'In ICSE Literature answers, follow P-E-E: Point (direct answer to the question) → Evidence (specific scene detail or brief fair-use phrase) → Explanation (how it reveals character or theme).',
        ],
        keyTerms: [
          { term: 'Soliloquy', definition: 'Speech delivered by a character alone on stage revealing private thoughts directly to the audience.' },
          { term: 'Verbal Irony', definition: 'Saying one thing while intentionally implying its sharper opposite for rhetorical effect.' },
        ],
        formulas: [
          { name: 'Analytical Paragraph Method', expression: 'P (Direct Point) + E (Textual Evidence) + E (Effect/Theme)', units: 'ICSE Paper 2', conditions: 'Every 3–4 mark context answer' },
        ],
        workedExample: {
          problem: 'How does contrasting a principled idealist with a pragmatic strategist heighten dramatic tension in political tragedy?',
          steps: [
            'Point: Their clash shifts the conflict from external politics to an internal ethical struggle.',
            'Evidence: The idealist trusts honour and public reason, while the pragmatist anticipates crowd psychology and tactical risk.',
            'Explanation: Every strategic mistake by the idealist builds tragic inevitability for the audience.',
          ],
          finalAnswer: 'A structured P-E-E response connects character contrast directly to tragic momentum.',
        },
        commonMistake: 'Retelling the plot instead of answering the specific analytical question ("how" or "why").',
        realLifeApplication: 'Critical reading of speeches, media literacy, persuasion ethics, and empathy across perspectives.',
        diagramConcept: {
          title: 'Dramatic Analysis Lens',
          nodes: ['Context & Setting', 'Speaker’s Rhetoric', 'Hidden Motive / Irony', 'Impact on Audience'],
          caption: 'Decode any extract systematically.',
        },
      },
      {
        id: 'eng-lit-poetry',
        title: 'Poetry, Imagery & Short Prose Analysis',
        level: 'Class 9 ICSE',
        summary: 'Identify metaphor, personification, alliteration, enjambment, symbolism, and narrative perspective in poetry and short stories.',
        subtopics: ['Figurative Language Toolkit', 'Tone, Mood & Rhythm', 'Symbolism & Setting in Short Stories', 'Comparing Themes Across Texts'],
        notes: [
          'Never merely name a poetic device ("the poet uses personification"); always explain WHAT effect it creates on mood or meaning.',
          'Tone is the writer’s attitude toward the subject (reflective, satirical, sombre); Mood is the emotional atmosphere experienced by the reader.',
          'In short fiction, examine the opening setting, turning point (climax), and final image—short stories compress huge meaning into small symbols.',
        ],
        keyTerms: [
          { term: 'Enjambment', definition: 'Continuation of a grammatical sentence across a poetic line break without terminal punctuation, creating momentum.' },
          { term: 'Juxtaposition', definition: 'Placing contrasting images or ideas side by side to sharpen thematic tension.' },
        ],
        formulas: [
          { name: 'Device Commentary Formula', expression: 'Device Name + Quoted Image + Sensory/Emotional Impact', units: 'analytical skill', conditions: 'Poetry & prose questions' },
        ],
        workedExample: {
          problem: 'Explain the difference between Simile and Metaphor with original examples.',
          steps: [
            'Simile makes an explicit comparison using "like" or "as": "The laboratory prism split daylight like a waterfall of colour."',
            'Metaphor makes a direct implicit identification: "Curiosity is a compass pointing beyond memorised pages."',
          ],
          finalAnswer: 'Similes compare explicitly; metaphors fuse two ideas directly for stronger imagery.',
        },
        commonMistake: 'Confusing Tone (author’s attitude) with Mood (reader’s emotional response).',
        realLifeApplication: 'Storytelling, presentation design, brand communication, and nuanced interpretation of written arguments.',
        diagramConcept: {
          title: 'Poem Unpacking Framework',
          nodes: ['Literal Meaning', 'Imagery & Sound Devices', 'Structural Shift (Volta)', 'Central Theme'],
          caption: 'Move from surface comprehension to deep literary insight.',
        },
      },
    ],
  },
  {
    id: 'robotics_ai',
    name: 'Robotics & Artificial Intelligence',
    shortName: 'Robotics & AI',
    tagline: 'Code Python, wire virtual ESP32/Arduino sensors, build logic gates, and demystify AI.',
    accentHex: '#6366f1',
    overview:
      'Aligned with modern ICSE Robotics & AI (Subject Code 66) and hands-on maker engineering: Python fundamentals, algorithms, flowcharts, digital logic gates, binary systems, sensors, Arduino/ESP32 microcontrollers, machine learning, NLP, computer vision, and responsible AI.',
    syllabusNote: 'Includes both prescribed ICSE Robotics & AI foundations and optional enrichment. Hardware labs are safe virtual simulations—never claiming physical board flashing.',
    chapters: [
      {
        id: 'rob-python-algo',
        title: 'Python Fundamentals, Algorithms & Flowcharts',
        level: 'Class 9 ICSE',
        summary: 'Design deterministic algorithms, build validated flowcharts, and write clean Python loops, conditionals, and list operations.',
        subtopics: ['Variables, Types & Expressions', 'Conditionals (if/elif/else)', 'For Loops & Range', 'Flowchart Symbols & Tracing'],
        notes: [
          'An algorithm is a finite, unambiguous, step-by-step procedure that transforms inputs into deterministic outputs.',
          'Standard Flowchart Symbols: Oval = Start/End, Parallelogram = Input/Output, Rectangle = Process, Diamond = Decision (Yes/No branch), Arrows = Control flow.',
          'Python uses indentation (4 spaces) rather than curly braces to define code blocks inside conditionals and loops.',
        ],
        keyTerms: [
          { term: 'Deterministic Computing', definition: 'Computation where identical inputs always follow the exact same rules to produce identical outputs.' },
          { term: 'Control Flow', definition: 'Order in which statements execute: Sequence, Selection (if/else), and Iteration (loops).' },
        ],
        formulas: [
          { name: 'Loop Iteration Count', expression: 'range(start, stop, step) → ⌈(stop − start)/step⌉', units: 'iterations', conditions: 'step > 0, stop > start' },
        ],
        workedExample: {
          problem: 'Trace the final value of total: total = 0; for i in range(1, 6): total += i',
          steps: [
            'range(1, 6) yields i = 1, 2, 3, 4, 5 (stop value 6 is excluded).',
            'total updates: 0 → 1 → 3 → 6 → 10 → 15.',
          ],
          finalAnswer: 'total = 15',
        },
        commonMistake: 'Thinking range(1, 5) includes 5—Python’s upper bound in range() is always exclusive.',
        realLifeApplication: 'Automation scripts, scientific data analysis, sensor telemetry loops, and game mechanics.',
        diagramConcept: {
          title: 'Problem-to-Code Workflow',
          nodes: ['Define Inputs & Outputs', 'Draw Flowchart', 'Dry-Run Trace Table', 'Implement & Test Python'],
          caption: 'Good engineers design logic before typing syntax.',
        },
        linkedLabId: 'cs-python',
      },
      {
        id: 'rob-hardware',
        title: 'Digital Logic, Binary, Arduino & ESP32 Robotics',
        level: 'Class 9 ICSE',
        summary: 'Understand binary arithmetic, Boolean logic gates, sensors (HC-SR04, DHT11, LDR), actuators, and safe low-voltage prototyping.',
        subtopics: ['Binary & Hexadecimal Systems', 'AND, OR, NOT, NAND, NOR, XOR Gates', 'Sensors & Actuators', 'Arduino vs ESP32 Architecture'],
        notes: [
          'Digital electronics represent information using two reliable voltage states: LOW (0) and HIGH (1).',
          'NAND and NOR are called Universal Gates because any other Boolean logic gate can be constructed solely from combinations of NANDs (or NORs).',
          'Arduino Uno uses an 8-bit ATmega328P (5 V logic); ESP32 uses a dual-core 32-bit processor (3.3 V logic) with built-in Wi-Fi and Bluetooth for IoT projects.',
          'Safety Rule: beginner school robotics must stay strictly on safe low-voltage DC (3.3 V–5 V USB/battery power), use current-limiting resistors (220 Ω–330 Ω) with LEDs, and never touch AC mains wiring.',
        ],
        keyTerms: [
          { term: 'PWM (Pulse Width Modulation)', definition: 'Rapidly switching a digital pin ON and OFF to vary average power delivered to LEDs, fans, or servo motors.' },
          { term: 'Ultrasonic Sensor (HC-SR04)', definition: 'Measures distance by timing a 40 kHz sound echo: d = (speed of sound × time) / 2.' },
        ],
        formulas: [
          { name: 'Ultrasonic Distance', expression: 'd = (v × t) / 2  ≈  (0.0343 cm/µs × t) / 2', units: 'cm', conditions: 'Air at ~20°C; divide by 2 for round-trip echo' },
          { name: 'LED Series Resistor', expression: 'R = (V_supply − V_LED) / I_LED', units: 'Ohm (Ω)', conditions: 'Typical red LED: V_LED ≈ 2 V, I ≈ 15 mA' },
        ],
        workedExample: {
          problem: 'An HC-SR04 sensor measures an echo pulse duration of 1000 µs. Calculate the obstacle distance.',
          steps: [
            'Total sound travel distance = 0.0343 cm/µs × 1000 µs = 34.3 cm.',
            'Divide by 2 (out and back): d = 34.3 / 2 = 17.15 cm.',
          ],
          finalAnswer: '17.15 cm from the sensor',
        },
        commonMistake: 'Forgetting to divide ultrasonic echo time by 2, or connecting an LED directly across 5 V without a protective resistor.',
        realLifeApplication: 'Autonomous rover obstacle avoidance, smart classroom energy monitors, and weather stations.',
        diagramConcept: {
          title: 'Sense → Think → Act Loop',
          nodes: ['Sensor Input (HC-SR04/LDR)', 'Microcontroller (ESP32)', 'Decision Logic (Threshold)', 'Actuator (Servo/LED/Fan)'],
          caption: 'The fundamental closed feedback loop of every robot.',
        },
        linkedLabId: 'cs-arduino',
      },
      {
        id: 'rob-ai-ml',
        title: 'Artificial Intelligence, Machine Learning & Responsible AI',
        level: 'Class 10 ICSE',
        summary: 'Differentiate rule-based programs from machine learning, explore neural networks, computer vision, NLP, and AI ethics.',
        subtopics: ['Structured vs Unstructured Data', 'Supervised, Unsupervised & Reinforcement Learning', 'Neural Networks, CV & NLP', 'Bias, Privacy & Responsible AI'],
        notes: [
          'Traditional deterministic code takes (Data + Explicit Rules) → Answers. Machine Learning takes (Data + Example Answers) → Learned Model Patterns.',
          'Structured data fits neatly into rows and columns (attendance spreadsheets, sensor CSVs); unstructured data includes images, audio, and essays.',
          'Responsible AI requires fairness (checking dataset bias), transparency (labelling AI-generated outputs clearly), privacy protection (especially for minors), and human oversight.',
        ],
        keyTerms: [
          { term: 'Training vs Testing Split', definition: 'Evaluating a learned model on unseen test examples to verify it generalises instead of memorising.' },
          { term: 'Computer Vision', definition: 'AI branch enabling machines to interpret pixels for object detection, classification, and medical imaging.' },
        ],
        formulas: [
          { name: 'Classification Accuracy', expression: 'Accuracy = (Correct Predictions / Total Predictions) × 100%', units: '%', conditions: 'Balanced evaluation set' },
        ],
        workedExample: {
          problem: 'A plant-leaf classifier correctly identifies 46 out of 50 test leaves. Calculate its accuracy and name one risk if all 50 images were taken in bright noon sunlight.',
          steps: [
            'Accuracy = (46 / 50) × 100% = 92%.',
            'Dataset bias risk: the model may fail in dim indoor or cloudy lighting because training data lacked diverse lighting conditions.',
          ],
          finalAnswer: '92% accuracy; vulnerable to lighting distribution shift.',
        },
        commonMistake: 'Assuming a high training score guarantees real-world reliability—overfitting happens when a model memorises training quirks.',
        realLifeApplication: 'Crop disease imaging, speech accessibility tools, anomaly detection in bridges, and adaptive study feedback.',
        diagramConcept: {
          title: 'Machine Learning Pipeline',
          nodes: ['Collect Diverse Data', 'Clean & Split (Train/Test)', 'Train Model', 'Audit Accuracy & Bias'],
          caption: 'Responsible engineering never skips the audit stage.',
        },
        linkedLabId: 'cs-logic',
      },
    ],
  },
];
