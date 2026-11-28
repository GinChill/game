import assert from 'node:assert/strict';
import test from 'node:test';
import { LANTERN, levels } from '../src/levels.ts';
import { direction, GRACE_SECONDS, Puzzle } from '../src/puzzle.ts';

function run(puzzle, seconds, target = null) {
  for (let i = 0; i < Math.round(seconds * 100); i++) puzzle.update(.01, 0, target);
}

function aim(puzzle, index) {
  return direction(LANTERN, puzzle.spans[index].marker);
}

for (const level of levels.filter(level => !level.bridges)) {
  test(level.title + ' can be completed in order and restarted', () => {
    const puzzle = new Puzzle(level);
    run(puzzle, 2);
    assert.equal(puzzle.phase, 'waiting');
    assert.deepEqual(puzzle.position, level.islands[0]);

    for (const [index, span] of puzzle.spans.entries()) {
      run(puzzle, 4, aim(puzzle, index));
      assert.equal(puzzle.island, index + 1);
      assert.ok(puzzle.walkable(span));
      assert.deepEqual(puzzle.position, level.islands[index + 1]);
    }
    assert.equal(puzzle.phase, 'arrived');
    const restarted = new Puzzle(level);
    assert.equal(restarted.island, 0);
    assert.equal(restarted.angle, level.initialAngle);
    assert.ok(restarted.spans.every(span => span.charge === 0));
  });
}

test('mist needs sustained light and interruptions clear its charge', () => {
  const puzzle = new Puzzle(levels[1]);
  const span = puzzle.spans[0];
  puzzle.angle = aim(puzzle, 0);
  run(puzzle, .5);
  assert.equal(puzzle.phase, 'forming');
  assert.equal(puzzle.walkable(span), false);
  for (let i = 0; i < 3; i++) puzzle.update(.05, 1, null);
  assert.equal(span.charge, 0);
  assert.deepEqual(puzzle.position, levels[1].islands[0]);
});

test('the wind gate stays unreal until the traveler lights the beacon', () => {
  const puzzle = new Puzzle(levels[3]);
  run(puzzle, 4, aim(puzzle, 0));
  run(puzzle, 4, aim(puzzle, 2));
  assert.equal(puzzle.island, 3);
  run(puzzle, 2, aim(puzzle, 3));
  assert.equal(puzzle.phase, 'locked');
  assert.equal(puzzle.island, 3);
  assert.equal(puzzle.spans[3].charge, 0);

  run(puzzle, 4, aim(puzzle, 2));
  assert.equal(puzzle.island, 1);
  run(puzzle, 4, aim(puzzle, 1));
  assert.equal(puzzle.island, 2);
  assert.equal(puzzle.beaconLit, true);
  run(puzzle, 4, aim(puzzle, 1));
  assert.equal(puzzle.phase, 'relight');
  assert.equal(puzzle.island, 2);
  run(puzzle, .6, -.4);
  run(puzzle, 4, aim(puzzle, 1));
  assert.equal(puzzle.island, 1);
  run(puzzle, 4, aim(puzzle, 2));
  assert.equal(puzzle.island, 3);
  run(puzzle, 4, aim(puzzle, 3));
  assert.equal(puzzle.phase, 'arrived');
  assert.equal(puzzle.island, puzzle.goal);
  assert.equal(new Puzzle(levels[3]).beaconLit, false);
});

test('light can form a detached bridge, but cannot activate a remote beacon or redirect a crossing', () => {
  const puzzle = new Puzzle(levels[3]);
  run(puzzle, 2, aim(puzzle, 1));
  assert.ok(puzzle.walkable(puzzle.spans[1]));
  assert.equal(puzzle.beaconLit, false);
  assert.equal(puzzle.island, 0);

  run(puzzle, 4, aim(puzzle, 0));
  run(puzzle, 1, aim(puzzle, 1));
  assert.equal(puzzle.phase, 'walking');
  puzzle.angle = aim(puzzle, 2);
  const stopped = puzzle.position;
  run(puzzle, .7);
  assert.equal(puzzle.phase, 'holding');
  assert.deepEqual(puzzle.position, stopped);
  run(puzzle, GRACE_SECONDS - .7);
  assert.equal(puzzle.phase, 'returned');
  assert.equal(puzzle.island, 1);
  run(puzzle, 4);
  assert.equal(puzzle.island, 3);
});

test('pointing at a future bridge does not detour or advance the traveler', () => {
  const puzzle = new Puzzle(levels[2]);
  run(puzzle, 2, aim(puzzle, 2));
  assert.ok(puzzle.walkable(puzzle.spans[2]));
  assert.equal(puzzle.island, 0);
  assert.deepEqual(puzzle.position, levels[2].islands[0]);
});

test('an interrupted crossing freezes, recovers with light, or returns to the last safe island', () => {
  const puzzle = new Puzzle(levels[0]);
  run(puzzle, 3.4, aim(puzzle, 0));
  assert.equal(puzzle.island, 1);
  run(puzzle, 1.2, aim(puzzle, 1));
  assert.equal(puzzle.phase, 'walking');
  const litAngle = aim(puzzle, 1);
  const darkAngle = litAngle - .4;
  puzzle.angle = darkAngle;
  const stopped = puzzle.position;
  run(puzzle, .2);
  assert.equal(puzzle.phase, 'holding');
  assert.deepEqual(puzzle.position, stopped);
  assert.equal(puzzle.walkable(puzzle.spans[1]), false);
  run(puzzle, .7, litAngle);
  assert.equal(puzzle.phase, 'walking');
  assert.notDeepEqual(puzzle.position, stopped);
  puzzle.angle = darkAngle;
  run(puzzle, GRACE_SECONDS + .04);
  assert.equal(puzzle.phase, 'returned');
  assert.equal(puzzle.island, 1);
  assert.deepEqual(puzzle.position, levels[0].islands[1]);
  run(puzzle, 4, litAngle);
  assert.equal(puzzle.phase, 'arrived');
});
