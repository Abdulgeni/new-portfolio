import test from 'node:test';
import assert from 'node:assert/strict';
import { ADDIS_ABABA, ROUTE_CITIES, arcPoints, insidePolygon, isLand, landDots, orient, toVec } from './globe';

test('the home town and the places around it are land', () => {
  assert.ok(isLand(ADDIS_ABABA[0], ADDIS_ABABA[1]), 'Addis Ababa');
  assert.ok(isLand(36.8, -1.3), 'Nairobi');
  assert.ok(isLand(15, 22), 'the Sahara');
  assert.ok(isLand(31, 30), 'Cairo');
  assert.ok(isLand(32.9, 39.9), 'Ankara');
  assert.ok(isLand(45, 18), 'Arabia');
});

test('well-known stretches of sea are not land', () => {
  assert.ok(!isLand(-30, 0), 'mid Atlantic');
  assert.ok(!isLand(-150, 0), 'Pacific');
  assert.ok(!isLand(70, -30), 'Indian Ocean');
  assert.ok(!isLand(18, 34), 'central Mediterranean');
  assert.ok(!isLand(33, 43.5), 'Black Sea');
  assert.ok(!isLand(50, 42), 'Caspian Sea');
  assert.ok(!isLand(38.5, 21), 'Red Sea');
});

test('the big landmasses are land', () => {
  assert.ok(isLand(-100, 40), 'United States');
  assert.ok(isLand(-60, -10), 'Brazil');
  assert.ok(isLand(100, 60), 'Siberia');
  assert.ok(isLand(78, 22), 'India');
  assert.ok(isLand(135, -25), 'Australia');
  assert.ok(isLand(10, 50), 'Germany');
  assert.ok(isLand(-40, 72), 'Greenland');
});

test('insidePolygon handles a simple square', () => {
  const square = [[0, 0], [10, 0], [10, 10], [0, 10]] as const;
  assert.ok(insidePolygon(5, 5, square));
  assert.ok(!insidePolygon(15, 5, square));
  assert.ok(!insidePolygon(5, -1, square));
});

test('toVec returns unit vectors facing the right way', () => {
  for (const [lon, lat] of [[0, 0], [38.74, 9.03], [-120, -45], [179, 80]] as const) {
    const [x, y, z] = toVec(lon, lat);
    assert.ok(Math.abs(Math.hypot(x, y, z) - 1) < 1e-9);
  }
  assert.deepEqual(toVec(0, 0).map((n) => Math.round(n)), [0, 0, 1]);
  assert.deepEqual(toVec(90, 0).map((n) => Math.round(n)), [1, 0, 0]);
  assert.deepEqual(toVec(0, 90).map((n) => Math.round(n)), [0, 1, 0]);
});

test('landDots covers about a third of the globe with evenly spread unit dots', () => {
  const coarse = landDots(6);
  const fine = landDots(3);
  assert.ok(coarse.length > 250 && coarse.length < 900, `coarse ${coarse.length}`);
  assert.ok(fine.length > coarse.length * 3, `fine ${fine.length}`);
  for (const [x, y, z] of fine) assert.ok(Math.abs(Math.hypot(x, y, z) - 1) < 1e-9);
});

test('an arc starts and ends on the surface and rises in the middle', () => {
  const [london] = ROUTE_CITIES.filter((c) => c.name === 'London');
  const arc = arcPoints(ADDIS_ABABA, london.at, 40);
  assert.equal(arc.length, 41);
  const norm = (v: readonly [number, number, number]) => Math.hypot(v[0], v[1], v[2]);
  assert.ok(Math.abs(norm(arc[0]) - 1) < 1e-9);
  assert.ok(Math.abs(norm(arc[40]) - 1) < 1e-9);
  assert.ok(norm(arc[20]) > 1.03, 'it lifts off the surface');
  const start = toVec(ADDIS_ABABA[0], ADDIS_ABABA[1]);
  for (let i = 0; i < 3; i++) assert.ok(Math.abs(arc[0][i] - start[i]) < 1e-9);
});

test('a longer route rises higher than a short one', () => {
  const near = arcPoints(ADDIS_ABABA, [41, 9], 20)[10];
  const far = arcPoints(ADDIS_ABABA, [-74, 40.71], 20)[10];
  assert.ok(Math.hypot(...far) > Math.hypot(...near));
});

test('a route to the same place stays finite', () => {
  const arc = arcPoints(ADDIS_ABABA, ADDIS_ABABA, 10);
  for (const p of arc) for (const n of p) assert.ok(Number.isFinite(n));
});

test('orient puts the chosen longitude in front of the viewer', () => {
  const front = orient(toVec(ADDIS_ABABA[0], 0), ADDIS_ABABA[0], 0);
  assert.ok(front[2] > 0.999);
  const back = orient(toVec(ADDIS_ABABA[0] + 180, 0), ADDIS_ABABA[0], 0);
  assert.ok(back[2] < -0.999);
  const tipped = orient(toVec(ADDIS_ABABA[0], 0), ADDIS_ABABA[0], 0.3);
  assert.ok(tipped[1] < 0, 'tipping the pole toward the viewer lowers the equator');
  assert.ok(Math.abs(Math.hypot(...tipped) - 1) < 1e-9);
});
