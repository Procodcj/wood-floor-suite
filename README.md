<p>
  <img src="logo.jpeg" alt="Wood Floor Suite Logo" width="88">
</p>

# Wood Floor Suite

A free, open source collection of professional tools built for the wood flooring industry.

## Live Demo

🔗 [procodcj.github.io/wood-floor-suite](https://procodcj.github.io/wood-floor-suite)

## Tools

### 📦 Pallet Calculator
Calculate the square footage of wood flooring from pallet and bundle data.

| Field | Description |
|---|---|
| Bundle Length | Length of the boards in a bundle (ft or in) |
| Board Width | Width of each board (ft or in) |
| Boards per Bundle | How many boards are in one bundle |
| Bundles per Pallet | How many bundles make up the pallet |

**Output:** Total sq ft per pallet, per bundle, and per board.

- Accepts whole numbers, decimals, simple fractions (`3/4`), and mixed numbers with spaces or jobsite hyphens (e.g. `12 3/4`, `12-3/4`, `5-1/2`)
- Strict input validation that blocks zero denominators (e.g. `1/0`), non-integer board/bundle counts, and invalid values from entering the calculation or history
- Supports inches and feet for both length and width
- Calculation history with grand total across multiple pallets
- New Calculation and Clear History buttons

---

### 📐 Room Estimator
Measure rooms and calculate the total square footage of a flooring project.

- Add as many rooms as needed (Kitchen, Master Bedroom, Hallway, etc.)
- Each room supports multiple sections for irregular shaped spaces
- Continuous live calculation updates subtotals and totals in place without losing input focus
- Strict positive-number validation blocks negative measurements and invalid keys
- Integrated **Waste Factor** selector (`0%`, `5%`, `10%`, `15%` quick presets or custom percentage)
- Detailed breakdown showing **Net Total**, **Waste (+ft²)**, and **Total Suggested Order**

---

### 🪣 Stain Calculator
Calculate exact mix quantities for oil-based and water-based wood stains using custom parts-based formulas.

**Oil Based Stain**
- 1 quart covers approximately 165 sq ft
- Supports any brand (optional) and text or numeric color identifiers (e.g. `Natural` or `200`)
- Automatic breakdown in quarts and ounces with total ounces for oil-based mixes (e.g. `18 oz`, `2 qt (64 oz total)`, `3 qt + 14 oz (110 oz total)`)
- Purchase guide shows how many quarts to buy per color

**Water Based Stain**
- 1 gallon covers approximately 700 sq ft
- Purchase guide shows how many gallons to buy per color

**Mix Validation**
- Strict per-row validation ensures every active color entry has both a valid positive parts value and a color name/number before calculating, preventing unbalanced mix proportions

---

### 🌡️ EMC Calculator
Calculate wood Equilibrium Moisture Content (EMC) and verify jobsite acclimation conditions prior to installation.

- Computes target **EMC (%)** using the Hailwood-Horrobin equation from the USDA Wood Handbook
- Supports jobsite temperature in **°F** or **°C** and Relative Humidity (`1–99% RH`)
- Checks jobsite environment against the recommended living range (`60–80 °F` / `15.5–26.7 °C` and `30–50% RH`)
- Optional **Moisture Meter Check** to compare wood moisture against target EMC (`±2%` acclimation window, flagging expansion/cupping or shrinkage/gapping risk)
- Verifies wood-to-subfloor moisture difference based on board width (`4%` max for narrow `< 3"` boards, `2%` max for wide `3"+` boards) and flags subfloors exceeding `12%` moisture

---

## Technical Specification

- **Stack:** Static HTML5, CSS3, and Vanilla JavaScript (ES6+) — zero external dependencies, frameworks, or build steps
- **Architecture:** Decoupled event handling via `addEventListener` and DOM event delegation (no inline event handlers), with targeted DOM updates for smooth performance
- **Security:** All user-supplied text is sanitized against XSS; all calculations run 100% client-side in the browser with no server, database, or data collection
- **Deployment:** Hosted directly on GitHub Pages

## Files

```
├── index.html              # Main menu
├── pallet-calculator.html  # Pallet Calculator
├── room-estimator.html     # Room Estimator
├── stain-calculator.html   # Stain Calculator
├── emc-calculator.html     # EMC Calculator
├── style.css               # Shared styles
├── home.css                # Home screen styles
├── room-estimator.css      # Room Estimator styles
├── stain-calculator.css    # Stain Calculator styles
├── emc-calculator.css      # EMC Calculator styles
├── app.js                  # Pallet Calculator logic
├── room-estimator.js       # Room Estimator logic
├── stain-calculator.js     # Stain Calculator logic
├── emc-calculator.js       # EMC Calculator logic
├── logo.jpeg               # Brand logo
└── favicon.ico             # Site favicon
```

## License

MIT License — free to use, modify, and distribute with attribution.