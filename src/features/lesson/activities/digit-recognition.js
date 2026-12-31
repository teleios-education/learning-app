// Extra examples of common handwritten forms. The course supplies the main
// examples, and the classifier accepts either stroke direction and order.
const additionalExamples = [
  [1, [[[50, 15], [50, 85]]]],
  [1, [[[25, 38], [38, 25], [67, 12], [66, 27], [59, 49], [55, 85]]]],
  [1, [[[32, 30], [51, 15], [51, 85]], [[30, 85], [71, 85]]]],
  [1, [[[31, 31], [51, 15], [45, 85]], [[26, 85], [69, 85]]]],
  [2, [[[26, 27], [42, 16], [61, 17], [74, 30], [73, 42], [30, 82], [75, 85]]]],
  [2, [[[15, 30], [53, 14], [66, 24], [75, 44], [69, 53], [22, 79], [30, 85], [59, 83], [85, 77]]]],
  [3, [[[27, 21], [45, 14], [64, 18], [73, 30], [47, 49], [65, 53], [75, 67], [68, 80], [49, 87], [28, 79]]]],
  [3, [[[24, 19], [67, 20], [67, 32], [57, 46], [42, 56], [54, 62], [59, 72], [52, 81], [39, 86], [24, 87]]]],
  [4, [[[25, 16], [25, 59], [78, 59]], [[62, 16], [62, 86]]]],
  [4, [[[53, 14], [39, 32], [27, 55], [84, 55]], [[53, 14], [53, 86]]]],
  [5, [[[74, 17], [30, 17], [28, 48], [51, 46], [69, 53], [76, 65], [69, 80], [49, 87], [26, 79]]]],
  [5, [[[42, 14], [43, 48], [52, 49], [60, 55], [63, 66], [58, 76], [46, 83], [27, 85]], [[52, 16], [81, 16]]]],
  [7, [[[23, 16], [78, 16], [46, 86]], [[39, 49], [71, 49]]]],
];

function segmentsFromStrokes(strokes) {
  return strokes.flatMap(stroke => stroke.slice(1).map((end, i) => [stroke[i], end]));
}

function normalize(segments) {
  const points = segments.flat();
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  const width = Math.max(...xs) - left;
  const height = Math.max(...ys) - top;
  const scale = Math.max(width, height);
  const samples = [];
  let length = 0;
  for (const [[x, y], [endX, endY]] of segments) {
    const distance = Math.hypot(endX - x, endY - y) / scale;
    const steps = Math.ceil(distance / 0.045);
    length += distance;
    for (let i = 0; i < steps; i++) {
      const progress = (i + 0.5) / steps;
      samples.push([
        (x + (endX - x) * progress - left - width / 2) / scale,
        (y + (endY - y) * progress - top - height / 2) / scale,
      ]);
    }
  }
  return { samples, length, scale, width: width / scale, height: height / scale };
}

function distanceToExample(input, example) {
  const ratio = input.length / example.length;
  // A child may go over a line twice. Let the shape comparison judge the
  // result when the extra ink follows the same path.
  if (ratio > 2.4 || ratio < 0.6) return Infinity;

  // Measure both ways. A partial digit can be near the example while still
  // missing important strokes, and extra marks should count against a match.
  return Math.max(coverageDistance(input.samples, example.samples),
    coverageDistance(example.samples, input.samples));
}

function coverageDistance(points, reference) {
  let total = 0;
  let farthest = 0;
  for (const [x, y] of points) {
    let nearest = Infinity;
    for (const [u, v] of reference) {
      nearest = Math.min(nearest, (x - u) ** 2 + (y - v) ** 2);
    }
    total += nearest;
    farthest = Math.max(farthest, nearest);
  }
  return Math.sqrt(total / points.length) + 0.35 * Math.sqrt(farthest);
}

export function createDigitRecognizer(digitStrokes) {
  const examples = [...Object.entries(digitStrokes), ...additionalExamples].flatMap(([digit, strokes]) => {
    const segments = segmentsFromStrokes(strokes);
    return [-0.16, 0, 0.16].flatMap(slant => [0.8, 1, 1.2].map(width => {
      const transformed = segments.map(segment => segment.map(([x, y]) => [x * width + y * slant, y]));
      return { digit: Number(digit), shape: normalize(transformed) };
    }));
  });

  return (segments, expected) => {
    if (!segments.length || segments.length > 500) return null;
    const input = normalize(segments);
    if (input.scale < 13 || input.length > 8) return null;
    const scores = Array(10).fill(Infinity);
    for (const { digit, shape } of examples) {
      scores[digit] = Math.min(scores[digit], distanceToExample(input, shape));
    }
    const ranked = scores.map((score, digit) => ({ digit, score })).sort((a, b) => a.score - b.score);
    const [best, second] = ranked;
    if (expected === 0 && best.digit === 0) {
      // A box reaches all four corners of its bounds. A rounded zero leaves space.
      const corners = new Set(input.samples.filter(([x,y]) =>
        Math.abs(x) > input.width * .42 && Math.abs(y) > input.height * .42
      ).map(([x,y]) => Math.sign(x) + ',' + Math.sign(y)));
      if (corners.size === 4) return null;
    }
    // Only ease the threshold for a clear first choice in early writing practice.
    // Keep the usual higher confidence requirement before naming another digit.
    if (best.digit === expected && best.score <= 0.151 && second.score - best.score >= 0.009) return best.digit;
    // Some early writers squeeze or stretch the whole digit. Try a modest
    // horizontal adjustment only for otherwise unrecognised shapes.
    if (expected !== undefined && best.score > 0.125 && best.score < 0.21) {
      for (const factor of [0.76, 1.32]) {
        const adjusted = normalize(segments.map(pair => pair.map(([x,y])=>[x*factor,y])));
        if (examples.some(({digit,shape}) => digit === expected && distanceToExample(adjusted,shape) < .116)) return expected;
      }
    }
    return best.score <= 0.125 && second.score - best.score >= 0.02 ? best.digit : null;
  };
}
