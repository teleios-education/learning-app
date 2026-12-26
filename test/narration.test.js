import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
import { createActivityRegistry } from '../src/features/lesson/activities/index.js';

// These new M04 and M05 prompts use device speech until both recordings are available.
const deviceSpeech = new Set([
  "Use the toys to tell a number story. Write it with numbers and signs. Three bears and two more make five. Take two bears away and three are left. Both sides of the equals sign show the same amount.",
  "The shelf has 3 bears. Add 2 more. Tap the new bears or drag them to the shelf.",
  "The shop has 5 bears. A child buys 2. Tap the group of 2 or drag it to the bag.",
  "Count the bears on the left side of the balance. How many are there?",
  "The shelf has 4 bears. Add 2 more. Tap the new bears or drag them to the shelf.",
  "The shop has 6 bears. A child buys 2. Tap the group of 2 or drag it to the bag.",
  "The shelf has 5 bears. Add 2 more. Tap the new bears or drag them to the shelf.",
  "The shop has 7 bears. A child buys 3. Tap the group of 3 or drag it to the bag.",
  "Help two market stalls count their sticks. Twelve and fourteen have two bundles altogether. Two loose sticks and four more make six. That gives twenty-six.",
  "Add 12 sticks and 15 sticks. Count the loose sticks under Ones. Tap a number or drag it to the box.",
  "Add 14 sticks and 23 sticks. Count the loose sticks under Ones. Tap a number or drag it to the box.",
  "Add 20 sticks and 20 sticks. Count the loose sticks under Ones. Tap a number or drag it to the box.",
  "Add 23 sticks and 15 sticks. Count the loose sticks under Ones. Tap a number or drag it to the box.",
  "Add 16 sticks and 12 sticks. Count the loose sticks under Ones. Tap a number or drag it to the box.",
  "Add 10 sticks and 30 sticks. Count the loose sticks under Ones. Tap a number or drag it to the box.",
  "Add 14 sticks and 25 sticks. Count the loose sticks under Ones. Tap a number or drag it to the box.",
  "Add 13 sticks and 14 sticks. Count the loose sticks under Ones. Tap a number or drag it to the box.",
  "Add 10 sticks and 20 sticks. Count the loose sticks under Ones. Tap a number or drag it to the box.",
  "What number goes in the box? 3 + 2 = 4 + □",
  "Tell a story with pictures. Turn it into a number sentence. Four ducks swim in a pond. Three more join them. Four plus three makes seven.",
  "Make up a story about these rabbits. Where are they? Choose a place.",
  "There are 2 bears on a shelf. We put 3 more on it. Which picture shows both groups?",
  "Make a toy shop story for 3 plus 2. Choose a toy to sell.",
  "There are 5 birds in a tree. Then 6 more fly in. Which picture shows both groups?",
  "Make a toy shop story for 6 plus 2. Choose a toy to sell.",
  "There are 4 fish in a pool. Then 6 more swim in. Which picture shows both groups?",
  "Make a toy shop story for 4 plus 5. Choose a toy to sell.",
  "Help the snack shop count the fruit on the trays. Put six and four together first. That makes ten. Three more make thirteen.",
  "Choose two trays to add first. Tap each tray or drag it to the box.",
  "Find two trays that make 10. Tap each tray or drag it to the box.",
  "Which tray adds nothing to our snack shop? Tap the empty tray.",
  "How many pieces of fruit are on both trays altogether? Choose the total.",
  "Which two numbers in 3 + 5 + 7 make 10?",
  "Four birds are in a tree. Six more join them. Which sum tells the story?",
  "Pack eggs into a box with 10 spaces. Keep the extra eggs beside the box. Seven eggs need three more to make ten. Take three from five. Two are left. Ten and two make twelve.",
  "You have 6 eggs and 5 more in the basket. How many will fill the gaps to make 10? Tap a number or drag it to the gaps.",
  "You have 8 eggs and 5 more in the basket. How many will fill the gaps to make 10? Tap a number or drag it to the gaps.",
  "You have 8 eggs and 6 more in the basket. How many will fill the gaps to make 10? Tap a number or drag it to the gaps.",
  "You have 7 eggs and 6 more in the basket. How many will fill the gaps to make 10? Tap a number or drag it to the gaps.",
  "You have 9 eggs and 5 more in the basket. How many will fill the gaps to make 10? Tap a number or drag it to the gaps.",
  "You have 6 eggs and 7 more in the basket. How many will fill the gaps to make 10? Tap a number or drag it to the gaps.",
  "Put two bags of gems together. Each tray holds 10 gems. Eight needs two more to make ten. Take two from seven. Five are left. Ten and five make fifteen.",
  "You have 8 gems and 7 more in the bag. How many will fill the gaps to make 10? Tap a number or drag it to the gaps.",
  "You have 12 gems. Add 3 more to the second tray. Tap “Add 1” or drag a gem to the tray.",
  "You have 14 gems. Add 6 more to the second tray. Tap “Add 1” or drag a gem to the tray.",
  "You have 13 gems. The bag is empty. How many gems do you have after adding zero?",
  "You have 9 gems and 4 more in the bag. How many will fill the gaps to make 10? Tap a number or drag it to the gaps.",
  "You have 11 gems. Add 6 more to the second tray. Tap “Add 1” or drag a gem to the tray.",
  "You have 12 gems. Add 8 more to the second tray. Tap “Add 1” or drag a gem to the tray.",
  "You have 12 gems. The bag is empty. How many gems do you have after adding zero?",
  "You have 7 gems and 6 more in the bag. How many will fill the gaps to make 10? Tap a number or drag it to the gaps.",
  "You have 13 gems. Add 3 more to the second tray. Tap “Add 1” or drag a gem to the tray.",
  "You have 15 gems. Add 5 more to the second tray. Tap “Add 1” or drag a gem to the tray.",
  "You have 16 gems. The bag is empty. How many gems do you have after adding zero?",
  "You have 8 eggs in a box that holds 10. How many more will fit?",
  "You have 8 gems and find 7 more. How many gems do you have now?",
  "Share berries between two cups for the little monster. Eight can be five and three. Move one berry to the right. Now we have four and four. We still have eight.",
  "There are 5 berries on the left and 3 on the right. Move one to the right in your head. How many will be on the left?",
  "There are 6 berries altogether. How many are hiding in the left cup? Tap or drag berries to show your answer. Then tap “Check”.",
  "There are 7 berries altogether. How many are hiding in the right cup? Tap or drag berries to show your answer. Then tap “Check”.",
  "Make 5 berries for the monster. How many go in the right cup? Choose a number below.",
  "There are 8 berries altogether. How many are hiding in the right cup? Tap or drag berries to show your answer. Then tap “Check”.",
  "Make 10 berries for the monster. How many go in the right cup? Choose a number below.",
  "There are 5 berries altogether. How many are hiding in the left cup? Tap or drag berries to show your answer. Then tap “Check”.",
  "There are 9 berries altogether. How many are hiding in the left cup? Tap or drag berries to show your answer. Then tap “Check”.",
  "There are 10 berries altogether. How many are hiding in the right cup? Tap or drag berries to show your answer. Then tap “Check”.",
  "Help the rocket count on from the bigger number. Two plus six is the same as six plus two. Start at six. Jump twice. Seven, eight!",
  "Add 2 and 6. Start the rocket on the bigger number. Which number is bigger?",
  "Add 5 and 3. Start the rocket on the bigger number. Which number is bigger?",
  "Add 4 and 0. Start the rocket on the bigger number. Which number is bigger?",
  "Add 3 and 7. Start the rocket on the bigger number. Which number is bigger?",
  "Add 6 and 3. Start the rocket on the bigger number. Which number is bigger?",
  "Add 0 and 5. Start the rocket on the bigger number. Which number is bigger?",
  "Add 2 and 5. Start the rocket on the bigger number. Which number is bigger?",
  "Add 4 and 3. Start the rocket on the bigger number. Which number is bigger?",
  "Add 8 and 0. Start the rocket on the bigger number. Which number is bigger?",
  "You have 3 counters. How many more make 10?",
  "Start at 6. Count on 3. Where do you land?",
  "Join 1 chick and 2 frogs. Tap each group or drag it to the box below.",
  "Join 2 chicks and 2 frogs. Tap each group or drag it to the box below.",
  "Join 3 chicks and 2 frogs. Tap each group or drag it to the box below.",
  "Join 3 chicks and 1 frog. Tap each group or drag it to the box below.",
  "Join 4 shells and 3 shells. Tap each group or drag it to the box below.",
  "Join 1 chick and 1 frog. Tap each group or drag it to the box below.",
  "Join 2 buttons and 6 buttons. Tap each group or drag it to the box below.",
  "There are 3 apples on the plate. Add 1 apple to fill the order. Tap or drag to add one at a time.",
  "There are 4 apples on the plate. Add 2 apples to fill the order. Tap or drag to add one at a time.",
  "There are 3 riders on the bus. Help 2 more get on. Tap or drag to add one at a time.",
  "There are 2 pears on the plate. Add 2 pears to fill the order. Tap or drag to add one at a time.",
  "There are 5 apples on the plate. Add 1 apple to fill the order. Tap or drag to add one at a time.",
  "There are 5 riders on the bus. Help 3 more get on. Tap or drag to add one at a time.",
  "There are 7 apples on the plate. Add zero. How many are there now?",
  "There are 3 pears on the plate. Add 2 pears to fill the order. Tap or drag to add one at a time.",
  "There are 6 apples on the plate. Add 1 apple to fill the order. Tap or drag to add one at a time.",
  "There are 7 riders on the bus. Help 2 more get on. Tap or drag to add one at a time.",
  "There are 5 apples on the plate. Add zero. How many are there now?",
  "Four riders are on a bus. Five more get on. How many riders are on the bus now?",
  'Make a banner for the parade. Choose a little group and repeat it. Red, blue, blue. Red, blue, blue. The fourth bead starts the group again.',
  'Choose 2 different objects for your group. Tap or drag each one to the banner.',
  'Choose 3 shapes for your group. Use at least 2 different shapes.',
  'Start at the flag on the left. Tap the fourth picture.',
  'Count from the left. Choose the fourth shape to finish the sentence.',
  'Start at the flag on the right. Tap the third toy.',
  'Start at the flag on the left. Tap the third toy.',
  'Which colour is hiding in fifth place? Tap a bead or drag it to the gap.',
  'Red, blue, blue repeats. What colour is the fifth bead?',
  'Help the toy teams compare their scores. Match each dot in the top row with one below it. The team with extra dots has more points.',
  'Which team has the fewest points? Tap it or drag it to Least.',
  'Compare the scores. Choose the words that fit between the numbers.',
  'The toys are ready for a race. Give out ribbons and stickers. Start at the flag. Count first, second, third. Only the third toy gets a ribbon.',
  ...[2,3,4].map(n=>'Give a star to any '+n+' toys. Tap each toy or drag a star onto it.'),
  ...['second','seventh','tenth','ninth'].map(p=>'Start at the flag on the left. Give the ribbon to the '+p+' toy.'),
  ...['second','third','fifth'].map(p=>'Start at the flag on the right. Give the ribbon to the '+p+' toy.'),
  'Which sign goes between 18 and 21?',
  'Start at the flag on the right. Which toy is third?',
  'Help a rabbit fix the broken bridge. Some patterns repeat the same shapes. Some numbers go up by the same amount each time.',
  'Which shape comes next? Tap it or drag it to the gap.',
  ...[[2,4],[10,15],[30,40],[12,14],[25,30],[60,70],[21,23],[45,50],[50,60]].map(([a,b])=>'Look at '+a+' and '+b+'. How much did the rabbit add?'),
  'Help a shopkeeper label the shelves and cross the bridge. A bundle holds 10 sticks. Look at the bundles and the loose sticks to read each number.',
  'Say the number on the card. Tap the words that match.',
  'Write the number twenty-six.',
  'Write the number eighty.',
  'We have 99 sticks. What will one more make? Tap or drag the stick into the box.',
  'Count forwards by 1. Write the next number on the bridge.',
  'Count backwards by 1. Write the next number on the bridge.',
  'What number goes in the box? 8, 10, □, 14',
  'Help the rocket fly by counting in fives and tens. One hand has 5 fingers. Two hands have 10. Three hands have 15.',
  'Build a town with towers and houses. A tower has 10 homes. A little house has 1 home.',
  ...['on in fives from 15','back in fives from 20','back in fives from 30','on in fives from 25','back in fives from 40',
    'on in tens from 30','back in tens from 40','back in tens from 60','on in tens from 40','back in tens from 70','on in tens from 70','on in tens from 80']
    .map(step=>'Count '+step+'. Tap or drag the next number to the star.'),
  ...['Make 14 sticks','Make 23 sticks','Make 46 sticks','Make 35 sticks','Build 30 homes','Build 78 homes','Build 100 homes',
    'Build 62 homes','The shop needs 43 pencils','The shop needs 57 pencils','The shop needs 64 pencils']
    .map(goal=>goal+'. Tap or drag the pieces you need.'),
  'Make a new bundle from the loose sticks. Tap “Tie 10 sticks”.',
  'What number goes in the box? 60, 50, □, 30',
  'There are 3 bundles of 10 sticks and 4 loose sticks. How many sticks are loose?',
  'Help me put the socks away in pairs. Two socks make a pair. If every sock has a partner, the number is even. If one sock is left over, the number is odd.',
  'Help pack the shoes for a trip. Each pair has two shoes. Count in twos as you pack each pair. Two, four, six.',
  'The basket is empty. Is 0 even or odd?',
  ...['2 socks','3 socks','9 buttons','10 shells','7 shells','8 buttons','4 shoes','5 shoes','6 shoes','7 shoes','8 shoes','9 shoes','10 shoes']
    .map(label=>'Make pairs with '+label+'. Tap two '+label.split(' ')[1]+' or drag one onto another.'),
  ...['','You have packed 2 shoes. ','You have packed 6 shoes. '].map(start=>start+'Count in twos. Tap each pair of shoes to pack it.'),
  'Seven socks make three pairs with one sock left over. Is 7 even or odd?',
  'There are 4 pairs of shoes. There are two in each pair. How many shoes altogether?',
  'Start at 24. One more stick makes 25. One more bundle makes 34. Two more bundles make 44.',
  'What is ten more than 27?',
  ...[24,30,69,60,59].map(n => 'What is one more than '+n+'?'),
  ...[24,40,69,50,79,90].map(n => 'What is one less than '+n+'?'),
  ...[26,45,37,32,48,23].flatMap(n => ['1 stick','10 sticks','20 sticks'].map(amount =>
    'Start at '+n+'. '+(n>32?'Take away ':'Add ')+amount+'. Choose what to move.')),

  'One bundle holds ten sticks. Two bundles make 20. Add one stick to make 21.',
  'We have 28 sticks. Add 1 stick to make 29.',
  'Which number is bigger? Choose a number.',
  'Count forwards by one.',
  'Which is bigger, 32 or 23?',
  'What comes after 100?',
  ...[23,36,28].map(n => 'Make '+n+' sticks for this house. Use bundles of 10 and loose sticks. Then tap Check.'),
  ...[27,40,35].map(n => 'Write the number just before '+n+'. Then tap Check.'),
]);

test('Grade 1 openings and review variants have both voices or a named device speech fallback', () => {
  const { lessons, quizzes, narration, visuals } = gradeOneMaths;
  const prompts = new Set();

  for (const lesson of lessons) {
    prompts.add(lesson.narration ?? `${lesson.intro} ${lesson.model}`);
    for (const phase of ['guided', 'check', 'retry']) {
      for (const [round, task] of lesson[phase].entries()) {
        // The age on an already-open birthday card is read with the live prompt.
        if (lesson.type === 'survey-cards' && phase !== 'guided') continue;
        const state = { stage: phase === 'guided' ? 'guided' : 'check', round, alternate: phase === 'retry', roundDone: false };
        const registry = createActivityRegistry({ state, lesson: () => lesson, task: () => task, visuals });
        const activity = registry.get(task.activityType ?? lesson.type);
        activity.reset();
        prompts.add(activity.spokenPrompt?.() ?? activity.prompt());
      }
    }
  }

  for (const quiz of quizzes) {
    for (const question of quiz.slots.flat()) {
      prompts.add(question.prompt ?? `Say and trace ${question.numeral}.`);
      if (question.followUp) prompts.add(question.followUp.prompt);
    }
  }

  for (const prompt of prompts) assert.ok(Object.hasOwn(narration, prompt) || deviceSpeech.has(prompt), `Missing narration for ${prompt}`);
  for (const [prompt, tracks] of Object.entries(narration)) {
    assert.deepEqual(Object.keys(tracks).sort(), ['cedar', 'marin'], prompt);
    for (const file of Object.values(tracks)) {
      const audio = readFileSync(new URL('../src/' + file, import.meta.url));
      assert.ok(audio.length > 1000 && audio.toString('ascii', 4, 8) === 'ftyp', file);
    }
  }
});
