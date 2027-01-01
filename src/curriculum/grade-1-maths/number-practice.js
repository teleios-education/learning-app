export const numberPrompts = {
  'steps-up': 'Count up. The first step has no stars. That means zero. Add one star to get one. Add one more to get two. Keep going up to five.',
  'steps-write': 'Write the numbers. I write 0 under the empty box. I count the stars in each new box and write how many I see. Three stars need a 3.',
  'steps-down': 'Count back. Start with five stars. Take one away. Now there are four. Take one more away. Now there are three.',
  'steps-gap': 'Fix the step. What goes between 5 and 3? Five is too many. I need one less than five. I put four stars on the step and write 4.',
  'steps-build': 'Count back. How many stars go on the yellow step? Tap Add a star to build it. Then tap Check.',
  'steps-label': 'Count the stars on the yellow step. Write the number in the box below. Then tap Check.',
  'steps-zero': 'Count the stars in each box. Write how many you see. If the box is empty, write zero.',

  'four-shells': 'Count the shells. One, two, three, four. I choose the card with 4 on it. It tells me how many shells I have.',
  'four-ways': 'Still four! Four dots and four toys look different. Both groups match the number 4. This word says four.',
  'fill-example': 'Make a group. My card says 3. I put three shells in the chest. One, two, three. I stop there. The other shells stay outside.',
  'find-dots': 'Count the dots. Choose the number that matches.',
  'fill-card': 'Make a group to match the card. Tap or drag shells into the chest. Then tap Check.',
  'copy-digit': 'Copy the number in the box. Write it yourself, then tap Check.',
  'plate-count': 'How many treats are on the plate? Write the number in the box. Then tap Check.',
  'write-turn': 'Your turn. Count the stars. Choose the matching number. Trace it, then try writing it yourself.',
  'watch-0': 'Write zero. The box is empty. We write zero. Start at the green dot. Go round to the left until you get back to the top.',
  'watch-1': 'Write one. I see one star. Start at the green dot. Go up to the right, then straight down.',
  'watch-2': 'Write two. I see two stars. Start at the green dot. Curve round the top. Slide down to the left. Draw a line across to the right.',
  'watch-3': 'Write three. I see three stars. Start at the green dot. Curve round to the middle. Make another curve below it.',
  'watch-4': 'Write four. I see four stars. Start at the green dot. Slide down to the left, then go across to the right. Lift your finger. Start at the top again and go straight down.',
  'watch-5': 'Write five. I see five stars. Start at the green dot. Go down and round. Lift your finger. Draw the top line from left to right.',
};

export function numberExample(scene, key) {
  const spoken = numberPrompts[key];
  const split = spoken.search(/[.!]/);
  return { scene, title: spoken.slice(0, split + (spoken[split] === '!' ? 1 : 0)), text: spoken.slice(split + 2), spoken };
}

// Each cue ends at a point in the same path the child will trace.
export const firstPencilCues = [
  [[0, 12, 'Go round to the left. Stop where you started.']],
  [[0, 1, 'Go up to the right.'], [0, 2, 'Go straight down.']],
  [[0, 5, 'Curve round the top.'], [0, 6, 'Slide down to the left.'], [0, 8, 'Go across to the right.']],
  [[0, 6, 'Curve round to the middle.'], [0, 12, 'Curve round again to the bottom.']],
  [[0, 1, 'Slide down to the left.'], [0, 2, 'Go across to the right.'], [1, 1, 'Start at the top. Go straight down.']],
  [[0, 1, 'Go straight down.'], [0, 8, 'Curve round to the bottom.'], [1, 1, 'Draw the top line from left to right.']],
];
