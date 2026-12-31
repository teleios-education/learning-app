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

test('allows slanted, angular and separated strokes in readable numbers', () => {
  const examples = [
    [1, [[[19, 43], [34, 30], [48, 19], [70, 10], [68, 24], [63, 41], [60, 60], [60, 80]]]],
    [2, [[[10, 35], [35, 24], [55, 13], [71, 27], [75, 43], [71, 50], [49, 61], [25, 71], [16, 80], [44, 85], [61, 82], [91, 74]]]],
    [3, [[[25, 18], [45, 19], [59, 18], [67, 20], [66, 32], [56, 44], [44, 54], [55, 61], [57, 70], [45, 80], [28, 83]]]],
    [5, [[[45, 14], [46, 22], [46, 40], [53, 42], [57, 45], [59, 51], [59, 61], [54, 67], [46, 70], [32, 71]], [[54, 16], [70, 16], [78, 16]]]],
    [5, [[[38, 12], [39, 29], [39, 53], [51, 55], [59, 61], [61, 74], [50, 88], [35, 90], [21, 90]], [[56, 14], [81, 13]]]],
  ];
  for (const [digit, strokes] of examples) assert.equal(read(strokes), digit, `handwritten ${digit}`);
});

test('beginner writing accepts squeezed and uneven digits without accepting other numbers', () => {
  const ink = strokes => strokes.flatMap(s=>s.slice(1).map((b,i)=>[s[i],b]));
  for (const [digit,width] of [[0,1.75],[2,.5],[3,.45]]) {
    const sample = ink(digitStrokes[digit].map(s=>s.map(([x,y])=>[x*width,y])));
    assert.equal(recognize(sample),null);
    assert.equal(recognize(sample,digit),digit);
  }
  const uneven = ink([[[28,28],[49,13],[54,13],[81,33],[58,37],[63,43],[40,54],[61,52],[77,56],[66,78],[74,85],[37,81],[36,83]]]);
  assert.equal(recognize(uneven,3),3);
  for (let expected=0; expected<=5; expected++) {
    for (let actual=0; actual<=9; actual++) {
      assert.equal(recognize(ink(digitStrokes[actual]),expected),actual);
    }
    for (const scribble of [
      [[[20,20],[80,24],[82,83],[25,81],[20,20]]],
      [[[20,20],[80,80]],[[80,20],[20,80]]],
      [[[20,20],[80,20],[20,40],[80,40],[20,60],[80,60]]],
      [[[20,20],[80,20]]],
    ]) assert.equal(recognize(ink(scribble),expected),null);
  }
});
