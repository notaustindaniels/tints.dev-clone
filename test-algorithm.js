/**
 * Test script for Supporting Colors Algorithm
 * Run with: node test-algorithm.js
 */

// Load the module
const SupportingColors = require('./www.tints.dev/www.tints.dev/assets/supporting-colors.js');

console.log('='.repeat(70));
console.log('Supporting Colors Algorithm Test');
console.log('='.repeat(70));

// Test colors with different hues
const testColors = [
  { name: 'Blue (Tailwind)', hex: '3B82F6' },
  { name: 'Red (Tailwind)', hex: 'EF4444' },
  { name: 'Green (Tailwind)', hex: '22C55E' },
  { name: 'Purple', hex: 'A855F7' },
  { name: 'Teal', hex: '14B8A6' },
  { name: 'Orange', hex: 'F97316' },
  { name: 'Pink', hex: 'EC4899' },
];

for (const testColor of testColors) {
  console.log('\n' + '-'.repeat(70));
  console.log(`Testing: ${testColor.name} (#${testColor.hex})`);
  console.log('-'.repeat(70));

  const result = SupportingColors.generateAllPaletteColors(testColor.hex);

  // Show primary info
  console.log('\nPrimary:');
  console.log(`  HSL: h=${result.primary.hsl.h.toFixed(1)}°, s=${result.primary.hsl.s.toFixed(1)}%, l=${result.primary.hsl.l.toFixed(1)}%`);

  // Show supporting colors
  console.log('\nSupporting Colors:');
  for (const [category, data] of Object.entries(result.supporting)) {
    const hsl = data.hsl;
    console.log(`  ${category.padEnd(10)}: h=${hsl.h.toFixed(1).padStart(6)}°, s=${hsl.s.toFixed(1).padStart(5)}%, l=${hsl.l.toFixed(1).padStart(5)}% → ${data.hex}`);
  }

  // Show grey variants
  console.log('\nGrey Variants:');
  for (const [name, data] of Object.entries(result.greys)) {
    const hsl = data.hsl;
    console.log(`  ${name.padEnd(10)}: h=${hsl.h.toFixed(1).padStart(6)}°, s=${hsl.s.toFixed(1).padStart(5)}%, l=${hsl.l.toFixed(1).padStart(5)}% → ${data.hex}`);
  }
}

// Verify that different primary colors produce different supporting hues
console.log('\n' + '='.repeat(70));
console.log('Verification: Different primaries → Different supporting hues');
console.log('='.repeat(70));

const warningHues = [];
const dangerHues = [];
const successHues = [];
const infoHues = [];

for (const testColor of testColors) {
  const result = SupportingColors.generateAllPaletteColors(testColor.hex);
  warningHues.push(result.supporting.warning.hsl.h);
  dangerHues.push(result.supporting.danger.hsl.h);
  successHues.push(result.supporting.success.hsl.h);
  infoHues.push(result.supporting.info.hsl.h);
}

console.log('\nWarning hues:', warningHues.map(h => h.toFixed(1) + '°').join(', '));
console.log('Danger hues: ', dangerHues.map(h => h.toFixed(1) + '°').join(', '));
console.log('Success hues:', successHues.map(h => h.toFixed(1) + '°').join(', '));
console.log('Info hues:   ', infoHues.map(h => h.toFixed(1) + '°').join(', '));

// Check ranges
console.log('\n' + '='.repeat(70));
console.log('Range Verification');
console.log('='.repeat(70));

const ranges = {
  warning: { min: 30, max: 55 },
  danger: { min: 350, max: 25 },  // wraps around
  success: { min: 100, max: 145 },
  info: { min: 205, max: 235 }
};

function inRange(hue, range) {
  if (range.min > range.max) {
    // Wrapping range (e.g., danger: 350-25)
    return hue >= range.min || hue <= range.max;
  }
  return hue >= range.min && hue <= range.max;
}

let allInRange = true;
for (const testColor of testColors) {
  const result = SupportingColors.generateAllPaletteColors(testColor.hex);
  for (const [category, range] of Object.entries(ranges)) {
    const hue = result.supporting[category].hsl.h;
    const valid = inRange(hue, range);
    if (!valid) {
      console.log(`❌ ${testColor.name} ${category}: ${hue.toFixed(1)}° NOT in range ${range.min}-${range.max}°`);
      allInRange = false;
    }
  }
}

if (allInRange) {
  console.log('✅ All supporting colors are within their semantic hue ranges!');
}

// ============================================================================
// PERCEIVED BRIGHTNESS MATCHING TEST
// ============================================================================

console.log('');
console.log('='.repeat(70));
console.log('Perceived Brightness Matching Test');
console.log('='.repeat(70));

/**
 * Calculate perceived brightness using the standard formula
 * @param {string} hex - Hex color value
 * @returns {number} Perceived brightness (0-1)
 */
function perceivedBrightness(hex) {
  hex = hex.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  return Math.sqrt(0.299 * r * r + 0.587 * g * g + 0.114 * b * b) / 255;
}

// Set up global for PaletteIntegration to find SupportingColors
global.SupportingColors = SupportingColors;

// Load PaletteIntegration
const PaletteIntegration = require('./www.tints.dev/www.tints.dev/assets/palette-integration.js');

// Test colors for PB matching
const pbTestColors = ['3B82F6', 'EF4444', '22C55E', 'A855F7'];
const STOPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
let allPbTestsPassed = true;

console.log('');
console.log('Testing that ALL swatches at each stop have matching perceived brightness:');
console.log('');

for (const primaryHex of pbTestColors) {
  const palettes = PaletteIntegration.generateAllPalettes(primaryHex);
  let colorPassed = true;
  const failedStops = [];

  console.log(`Testing ${primaryHex}:`);

  for (const stop of STOPS) {
    // Collect all swatches at this stop
    const pbAtStop = [];

    // Primary
    const primarySwatch = palettes.primary.swatches.find(s => s.stop === stop);
    if (primarySwatch) {
      pbAtStop.push({ name: 'primary', pb: perceivedBrightness(primarySwatch.hex), hex: primarySwatch.hex });
    }

    // Supporting colors
    for (const [name, palette] of Object.entries(palettes.supporting)) {
      const swatch = palette.swatches.find(s => s.stop === stop);
      if (swatch) {
        pbAtStop.push({ name, pb: perceivedBrightness(swatch.hex), hex: swatch.hex });
      }
    }

    // Calculate max difference
    const min = Math.min(...pbAtStop.map(x => x.pb));
    const max = Math.max(...pbAtStop.map(x => x.pb));
    const diff = (max - min) * 100;

    // Allow 5% tolerance for non-500 stops (tints.dev algorithm may introduce variation)
    // 500 stops should match within 1% (our algorithm directly controls these)
    const tolerance = stop === 500 ? 1 : 5;

    if (diff > tolerance) {
      colorPassed = false;
      failedStops.push({ stop, diff, values: pbAtStop });
    }
  }

  if (colorPassed) {
    console.log(`  ✅ All stops match within tolerance`);
  } else {
    allPbTestsPassed = false;
    for (const fail of failedStops) {
      console.log(`  ❌ Stop ${fail.stop}: differs by ${fail.diff.toFixed(2)}%`);
      for (const item of fail.values) {
        console.log(`       ${item.name.padEnd(10)}: PB=${item.pb.toFixed(4)} (${item.hex})`);
      }
    }
  }
}

console.log('');
if (allPbTestsPassed) {
  console.log('✅ All perceived brightness tests passed!');
} else {
  console.log('❌ Some perceived brightness tests failed!');
  console.log('');
  console.log('Note: The 500 stop is directly controlled by our algorithm (1% tolerance).');
  console.log('Other stops are generated by tints.dev algorithm which uses HSLuv lightness,');
  console.log('not perceived brightness. Some variation is expected (5% tolerance).');
  process.exit(1);  // Exit with error code for CI/CD integration
}

console.log('\n' + '='.repeat(70));
console.log('Test Complete');
console.log('='.repeat(70));
