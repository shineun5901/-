const test = require('node:test');
const assert = require('node:assert/strict');
const {
  scoreWhisk, scoreRolling, scorePiping, scoreEggCrack, scoreMeasure,
  scorePour, scoreOven, scoreSpread, scoreTopping
} = require('../cooking-physics.js');

function circleSamples(rotations = 5, duration = 5000, radius = .9) {
  return Array.from({ length: 121 }, (_, i) => {
    const angle = i / 120 * Math.PI * 2 * rotations;
    return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius, t: i / 120 * duration, pressure: .5 };
  });
}

function rollingSamples(pressure = .5) {
  return Array.from({ length: 161 }, (_, i) => ({
    x: Math.sin(i / 160 * Math.PI * 8) * .12,
    z: Math.sin(i / 160 * Math.PI * 8) * 2.15,
    t: i / 160 * 6500,
    pressure
  }));
}

test('empty input is safe and scores zero', () => {
  assert.deepEqual(scoreWhisk([]), { progress:0, accuracy:0, speed:0, score:0, rotations:0 });
  assert.equal(scoreRolling([]).score, 0);
  assert.equal(scorePiping([]).score, 0);
});

test('steady circular whisking reaches excellent quality', () => {
  const result = scoreWhisk(circleSamples());
  assert.ok(result.progress >= 95, JSON.stringify(result));
  assert.ok(result.accuracy >= 85, JSON.stringify(result));
  assert.ok(result.speed >= 80, JSON.stringify(result));
  assert.ok(result.score >= 88, JSON.stringify(result));
});

test('straight frantic whisking is worse than a circular path', () => {
  const straight = Array.from({ length:121 }, (_,i)=>({x:(i%2)*1.8-.9,z:0,t:i*18,pressure:.5}));
  assert.ok(scoreWhisk(straight).score < scoreWhisk(circleSamples()).score - 25);
});

test('over-whipping is detected and loses quality', () => {
  const ideal = scoreWhisk(circleSamples(5, 5000));
  const over = scoreWhisk(circleSamples(9, 9000));
  assert.equal(over.overworked, true);
  assert.ok(over.score < ideal.score - 20, JSON.stringify({ideal,over}));
});

test('controlled back-and-forth rolling produces even thin dough', () => {
  const result = scoreRolling(rollingSamples());
  assert.ok(result.progress >= 90, JSON.stringify(result));
  assert.ok(result.strokes >= 6, JSON.stringify(result));
  assert.ok(result.thickness >= .25 && result.thickness <= .55, JSON.stringify(result));
  assert.ok(result.score >= 80, JSON.stringify(result));
});

test('rolling pressure changes quality', () => {
  assert.ok(scoreRolling(rollingSamples(.5)).score > scoreRolling(rollingSamples(.02)).score + 20);
});

test('even ring piping beats clustered or off-cake piping', () => {
  const ring = Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return {x:Math.cos(a)*.78,z:Math.sin(a)*.78,size:.16}});
  const clustered = Array.from({length:12},(_,i)=>({x:.7+i*.01,z:.05,size:.16}));
  const overflow = ring.map(p=>({...p,x:p.x*2,z:p.z*2}));
  const good = scorePiping(ring);
  assert.ok(good.progress >= 95, JSON.stringify(good));
  assert.ok(good.score >= 85, JSON.stringify(good));
  assert.ok(good.score > scorePiping(clustered).score + 25);
  assert.ok(good.score > scorePiping(overflow).score + 35);
});

test('egg cracking rewards a centered controlled rim impact', () => {
  const ideal = scoreEggCrack({distance:.05, speed:2.4, shellPieces:0});
  const wild = scoreEggCrack({distance:1.2, speed:7.5, shellPieces:3});
  assert.equal(ideal.ready, true);
  assert.ok(ideal.score >= 90, JSON.stringify(ideal));
  assert.ok(ideal.score > wild.score + 45);
});

test('measuring rewards stopping near the target amount', () => {
  assert.ok(scoreMeasure(100, 100).score >= 98);
  assert.ok(scoreMeasure(100, 150).score < 60);
  assert.equal(scoreMeasure(100, 55).ready, false);
});

test('pouring rewards complete and centered batter transfer', () => {
  const good = scorePour({amount:98, centerError:.08, spill:1});
  const messy = scorePour({amount:65, centerError:1.4, spill:25});
  assert.equal(good.ready, true);
  assert.ok(good.score >= 90, JSON.stringify(good));
  assert.ok(good.score > messy.score + 35);
});

test('oven score uses both temperature and bake timing', () => {
  assert.ok(scoreOven({temperature:180, elapsed:30, targetTime:30}).score >= 98);
  assert.ok(scoreOven({temperature:235, elapsed:46, targetTime:30}).score < 45);
});

test('spread coverage and strawberry balance affect decoration quality', () => {
  assert.ok(scoreSpread({coverage:94, evenness:90}).score >= 90);
  const ring = Array.from({length:8},(_,i)=>{const a=i/8*Math.PI*2;return {x:Math.cos(a)*.72,z:Math.sin(a)*.72}});
  const pile = Array.from({length:8},(_,i)=>({x:.75+i*.01,z:.05}));
  assert.ok(scoreTopping(ring).score > scoreTopping(pile).score + 25);
});
