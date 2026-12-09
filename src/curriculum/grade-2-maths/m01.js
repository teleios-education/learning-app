const exchange = target => ({ kind: 'exchange', target });
const stock = (target, options) => ({ kind: 'stock', target, options });
const build = (target, digits = false) => ({ kind: 'build', target, digits });
const bridge = (from, to) => ({
  activityType: 'hundred-bridge', kind: 'bridge',
  path: Array.from({ length: to - from + 1 }, (_, i) => from + i),
});
const read = (number, options) => ({ activityType: 'number-mail', kind: 'read', number, options });
const match = (number, options) => ({ kind: 'match', number, options, modelBundles: true });
const write = (kind, number) => ({ kind, number, modelBundles: true });
const partition = (target, take) => ({ kind: 'partition', target, take });
const estimate = (target, options) => ({ target, options });

export const m01 = [
  {
    id: 'G2-M01-L01', unitId: 'M01', short: 'Count to 200', title: 'Stock the Seed Shop',
    type: 'place-value-lab', art: ['🌱', '📦', '🌻'],
    intro: 'The seed shop needs help counting its stock. Count loose seeds, bundles of ten and boxes of one hundred.',
    model: 'Nine tens and nine ones make 99. Add one seed. Bundle ten ones into a ten, then pack ten tens as one hundred. The same trade takes you from 199 to 200.',
    guided: [
      stock(17, [17, 7, 27]), exchange(99), stock(93, [39, 93, 90]), exchange(199),
      bridge(98, 102), stock(110, [101, 100, 110]), build(135),
    ],
    check: [
      bridge(97, 103), bridge(196, 200),
      read(17, [70, 17, 71]), read(93, [93, 39, 90]),
      read(110, [101, 100, 110]), read(200, [20, 200, 2]),
      build(148), stock(148, [184, 148, 140]),
    ],
    retry: [
      bridge(96, 101), bridge(197, 200),
      read(16, [60, 16, 61]), read(94, [94, 49, 90]),
      read(120, [102, 120, 20]), read(200, [20, 100, 200]),
      build(153), stock(153, [135, 150, 153]),
    ],
  },
  {
    id: 'G2-M01-L02', unitId: 'M01', short: 'Read and write number words', title: 'Number Post',
    type: 'number-mail', art: ['✉️', '📮', '🏡'],
    intro: 'Deliver the post by matching an address written in words to the right house number.',
    model: 'Forty-six is four tens and six ones, so it is 46. Fourteen is 14 and forty is 40. Zero is 0, one hundred is 100, and one hundred and one is 101.',
    guided: [
      match(19, [19, 90, 9]), match(40, [14, 4, 40]), match(71, [17, 71, 70]), match(100, [10, 100, 101]),
      write('word', 46), write('figure', 101),
    ],
    check: [
      read(73, [37, 73, 70]), read(100, [100, 10, 101]),
      write('word', 85), write('word', 100),
      write('figure', 0), write('figure', 60), write('figure', 101),
    ],
    retry: [
      read(82, [28, 82, 80]), read(100, [10, 100, 110]),
      write('word', 74), write('word', 100),
      write('figure', 0), write('figure', 50), write('figure', 104),
    ],
  },
  {
    id: 'G2-M01-L03', unitId: 'M01', short: 'Build tens and ones', title: 'Bundle Builder',
    type: 'place-value-lab', art: ['📦', '🌱', '🔢'],
    intro: 'Fill the shop orders. Put bundles of ten in the tens column and loose seeds in the ones column.',
    model: 'In 62, the 6 is worth 60 and the 2 is worth 2. Take away the two loose seeds to make 60. The zero holds the ones place and shows that there are no loose seeds.',
    guided: [build(47, true), build(74, true), build(70, true)],
    check: [build(90, true), build(39, true)],
    retry: [build(80, true), build(58, true)],
  },
  {
    id: 'G2-M01-L04', unitId: 'M01', short: 'Split numbers in two ways', title: 'Trade a Ten',
    type: 'place-value-lab', art: ['📦', '🤝', '🌱'],
    intro: 'The seed bank can swap a bundle of ten for ten loose seeds so you can take some away.',
    model: '23 is 20 + 3. Trade one ten to show 23 as 10 + 13. You still have 23, and now you can take eight loose seeds. Ten and five are left, so the answer is 15.',
    guided: [partition(34, 6), partition(41, 5)],
    check: [partition(52, 7), partition(63, 8)],
    retry: [partition(42, 6), partition(71, 5)],
  },
  {
    id: 'G2-M01-L05', unitId: 'M01', short: 'Estimate on a number line', title: 'Number Line Rescue',
    type: 'number-line-lab', art: ['🚩', '🔎', '🗺️'],
    intro: 'Find the best place to put a flag so the delivery team knows where to stop.',
    model: '48 is just before 50 on a line from 0 to 100. On a hundred square, it fills four rows and eight more spaces. With bundles, it is four tens and eight loose ones.',
    guided: [estimate(19, [19, 91, 29]), estimate(78, [87, 77, 78])],
    check: [estimate(72, [27, 72, 71]), estimate(36, [63, 35, 36])],
    retry: [estimate(26, [26, 62, 27]), estimate(84, [48, 85, 84])],
  },
];
