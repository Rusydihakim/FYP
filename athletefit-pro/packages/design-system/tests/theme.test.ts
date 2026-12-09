import test from 'node:test';
import assert from 'node:assert/strict';
import {
  gradient04Dark,
  gradient04Light,
  radii,
  spacing,
  typography,
} from '../src/theme';

test('dark and light theme palettes expose identical token keys and correct modes', () => {
  assert.equal(gradient04Dark.mode, 'dark');
  assert.equal(gradient04Light.mode, 'light');

  const darkKeys = Object.keys(gradient04Dark).sort();
  const lightKeys = Object.keys(gradient04Light).sort();
  assert.deepEqual(darkKeys, lightKeys);

  for (const key of darkKeys) {
    const darkVal = gradient04Dark[key as keyof typeof gradient04Dark];
    const lightVal = gradient04Light[key as keyof typeof gradient04Light];
    assert.equal(typeof darkVal, 'string');
    assert.equal(typeof lightVal, 'string');
    assert.ok(darkVal.length > 0);
    assert.ok(lightVal.length > 0);
  }
});

test('spacing and radii tokens are strictly increasing positive scales', () => {
  assert.ok(spacing.xs < spacing.sm && spacing.sm < spacing.md && spacing.md < spacing.lg);
  assert.ok(spacing.lg < spacing.xl && spacing.xl < spacing.xxl && spacing.xxl < spacing.xxxl);
  assert.ok(radii.sm < radii.md && radii.md < radii.lg && radii.lg < radii.xl && radii.xl < radii.pill);
});

test('typography tokens define positive fontSize and lineHeight >= fontSize', () => {
  for (const [name, style] of Object.entries(typography)) {
    assert.ok(style.fontSize > 0, `${name} fontSize must be > 0`);
    assert.ok(
      style.lineHeight >= style.fontSize,
      `${name} lineHeight must be >= fontSize`
    );
  }
});
