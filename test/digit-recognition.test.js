import assert from 'node:assert/strict';
import test from 'node:test';
import { digitStrokes } from '../src/curriculum/grade-1-maths/visuals.js';
import { createDigitRecognizer } from '../src/features/lesson/activities/digit-recognition.js';

const recognize = createDigitRecognizer(digitStrokes);
const read = strokes => recognize(strokes.flatMap(stroke => stroke.slice(1).map((end, i) => [stroke[i], end])));

test('reads the taught numerals in either stroke order and direction', () => {
  for (const [digit, strokes] of Object.entries(digitStrokes)) {
    assert.equal(read(strokes), Number(digit));
    const reversed = strokes.map(stroke => [...stroke].reverse()).reverse();
    assert.equal(read(reversed), Number(digit));
  }
});

test('recognizes alternative forms and uneven handwritten curves', () => {
  assert.equal(read([[[40, 20], [40, 68]]]), 1);
  assert.equal(read([[[28, 28], [39, 19], [58, 20], [71, 27], [70, 39], [62, 50], [34, 80], [77, 84]]]), 2);
  assert.equal(read([[[23, 17], [24, 56], [75, 57]], [[62, 20], [61, 86]]]), 4);
  assert.equal(read([[[68, 21], [31, 22], [27, 50], [51, 44], [70, 55], [72, 70], [61, 82], [38, 85], [24, 79]]]), 5);
});

test('rejects blank, tiny, crossed, zigzag, and box-shaped ink', () => {
  for (const strokes of [
    [],
    [[[40, 30], [43, 35]]],
    [[[20, 20], [80, 80]], [[80, 20], [20, 80]]],
    [[[20, 20], [80, 20], [20, 40], [80, 40], [20, 60], [80, 60]]],
    [[[20, 20], [80, 24], [82, 83], [25, 81], [20, 20]]],
  ]) {
    assert.equal(read(strokes), null);
  }
});

test('accepts a curved handwritten 4 with a long crossbar, even when retraced', () => {
  // Centreline estimated from the reported example.
  const crossbar = [[52, 7], [50, 15], [41, 26], [34, 37], [28, 49], [29, 51], [48, 50], [65, 51], [83, 51]];
  const stem = [[52, 6], [53, 20], [53, 43], [54, 59], [54, 72]];
  assert.equal(read([crossbar, stem]), 4);
  assert.equal(read([crossbar, stem, [...stem].reverse()]), 4);
});
