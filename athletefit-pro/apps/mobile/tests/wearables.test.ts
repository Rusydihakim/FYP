import test from 'node:test';
import assert from 'node:assert/strict';
import { inferHrZone, normalizeWearableReading } from '../src/services/wearables/syncAdapter';

test('inferHrZone returns null for missing or non-positive inputs', () => {
  assert.equal(inferHrZone(null), null);
  assert.equal(inferHrZone(0), null);
  assert.equal(inferHrZone(-10), null);
  assert.equal(inferHrZone(140, 0), null);
});

test('inferHrZone maps heart rate percentages to zones 1 through 5', () => {
  // Using maxHr = 200 for clean percentage boundaries
  assert.equal(inferHrZone(100, 200), 1); // 50% < 60%
  assert.equal(inferHrZone(120, 200), 2); // 60%
  assert.equal(inferHrZone(140, 200), 3); // 70%
  assert.equal(inferHrZone(160, 200), 4); // 80%
  assert.equal(inferHrZone(185, 200), 5); // 92.5% >= 90%
});

test('normalizeWearableReading clamps physiological bounds and handles NaN/Infinity', () => {
  const clamped = normalizeWearableReading('garmin', {
    heartRate: 300, // clamped to 225
    speedMps: 25.4, // clamped to 12.5
    distanceMeters: -50, // clamped to 0
    caloriesBurned: 412.6, // rounded to 413
    recordedAt: '2026-12-09T08:00:00Z',
  });

  assert.equal(clamped.provider, 'garmin');
  assert.equal(clamped.heartRate, 225);
  assert.equal(clamped.hrZone, 5);
  assert.equal(clamped.speedMps, 12.5);
  assert.equal(clamped.distanceMeters, 0);
  assert.equal(clamped.caloriesBurned, 413);
  assert.equal(clamped.recordedAt, '2026-12-09T08:00:00Z');

  const invalid = normalizeWearableReading('apple_health', {
    heartRate: Number.NaN,
    speedMps: Number.POSITIVE_INFINITY,
    distanceMeters: null,
    caloriesBurned: undefined,
  });

  assert.equal(invalid.heartRate, null);
  assert.equal(invalid.hrZone, null);
  assert.equal(invalid.speedMps, null);
  assert.equal(invalid.distanceMeters, null);
  assert.equal(invalid.caloriesBurned, null);
});
