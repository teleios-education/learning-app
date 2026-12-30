import { labelNarration } from './teen-labels.js';
import { journeyNarration } from './teen-journey.js';
import { partsWordsNarration } from './parts-words.js';
import { shopNarration } from './depot-shop.js';
import { studioNarration } from './ten-studio.js';
import { units } from './units.js';
import { digitStrokes, shapeTiles, toys } from './visuals.js';
import { m01 } from './m01.js';
import { m01Narration } from './m01-narration.js';
import { gradeOneNarrationIndex } from './narration-index.js';
import { earlyNarration } from './early-m02.js';
import { m02 } from './m02.js';
import { m03 } from './m03.js';
import { m04 } from './m04.js';
import { m05 } from './m05.js';
import { m06 } from './m06.js';
import { m07 } from './m07.js';
import { m08 } from './m08.js';
import { m09 } from './m09.js';
import { m10 } from './m10.js';
import { m11 } from './m11.js';
import { m12 } from './m12.js';
import { m13 } from './m13.js';
import { m14 } from './m14.js';
import { m15 } from './m15.js';
import { m16 } from './m16.js';
import { countingReviews } from './counting-reviews.js';
import { operationsReviews } from './operations-reviews.js';
import { everydayReviews } from './everyday-reviews.js';
import { shapesDataReviews } from './shapes-data-reviews.js';
import { gradeOneRetryOrder } from './retry-order.js';

export const lessons = [...m01, ...m02, ...m03, ...m04, ...m05, ...m06, ...m07, ...m08, ...m09, ...m10, ...m11, ...m12, ...m13, ...m14, ...m15, ...m16];

export const gradeOneMaths = {
  id: 'grade-1-maths',
  grade: 1,
  subject: 'Maths',
  homeReferences: [
    { label: 'Nigerian coins', url: 'https://www.cbn.gov.ng/currency/legaltender.html' },
    { label: 'British coins', url: 'https://www.royalmint.com/collect/collector-resources/uk-coin-mintage-figures/' },
    { label: 'Bank of England notes', url: 'https://www.bankofengland.co.uk/banknotes/current-banknotes' },
    { label: 'Nigeria Primary 1 · Whole numbers 1–5', url: 'https://www.nerdc.gov.ng/content_manager/primary/pri1-3_maths.pdf#page=1' },
    { label: 'England Year 1 · Number and place value', url: 'https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study#year-1-programme-of-study' },
  ],
  homeGuide: {
    M01: [
      'Mix two kinds of toys. Ask your child to put matching toys together, touch each toy once to count it, then draw or write the number for each group.',
      'For Number Steps, make six paper doors. Write 0 to 5 on them. Put that many toys behind each door. Leave door 0 empty. Count back from 5 and hide one door. Which number is missing?',
      'Give three dolls four cups. Which group has more? Make the groups equal. Ask your child to write how many cups there are now.',
      'Label small collections with one to five. Try two words at a time. Say three or five and ask your child to write the word without looking.',
      'Put five buttons on two plates. Move one button across. How many are on each plate now? Cover a plate and ask how many buttons are hiding.',
      'Rearrange the toys. Ask, “How many now?” Listen for one number per toy. The last number tells you how many there are.',
    ],
    M02: [
      'Empty a bowl. Put one object back, then take it out again. Make seven with five buttons and two more. Move one to make four and three. Ask how many there are now. Put seven buttons in ten spaces. Ask how many more will fit before filling them. Split six to ten buttons between two plates. Try one total each day. Cover four of nine and ask how many are hidden. Label seed trays with number words. Say “eight” and ask your child to write it. Show groups of zero to ten objects in a mixed order and ask your child to write each number. Pair up eight hats and six dolls. Which group has more? Arrange groups of six to nine both ways. Tie ten sticks once. Write 10. Add one stick and write 11. Add another and write 12. Take one away. Which digit changes?',
    ],
    M03: [
      'Put ten bottle tops in two rows of five. Add five more, cover those five and ask how many are hidden. Build 17. Add one at a time until you have two full groups of ten. Ask why 20 ends in zero. Write 13 on a paper envelope then ask your child to write thirteen beside it. Try a new envelope with the word first.',
      'Tie ten sticks together. Add loose sticks and label each set from eleven to twenty. Say twelve, fourteen and eighteen for your child to spell. Match nine plates with six cups. Ask how many more cups you need and why.',
      'Lay cards 1 to 20 in order. Move a toy back from 20 to 9. Hide 17 and ask which number belongs between 18 and 16. Make envelopes in sets of five. Say a number and have your child write both the digits and the word.',
    ],
    M04: [
      'Make a pattern with a spoon, a cup and a cup. Repeat the group. Ask which item comes fourth. Later, make a different pattern and cover the fifth item. Ask your child to say what is missing and why.',
      'Compare 5 buttons with 7. Swap the groups and ask your child to read both comparisons. Later, line up ten toys. Mark the start with a spoon, find the fifth toy, then move the spoon to the other end. Ask for the third toy, then for any three toys.',
      'Make a new path starting at 21. Ask what goes between 23 and 27 when each jump adds 2. Later, ask your child to point to 16 and 60 on a chart, write a shelf label for seventy and count back from 102.',
      'Clap in groups of five. Count on from 25 in fives and from 40 in tens, then count back. Later, make 25 sticks with one bundle and 15 loose sticks. Ask your child to tie ten more together and explain why there are still 25.',
      'Put a button on 24 on a number chart. Add a stick and move one space. Reset to 24 and add a bundle of ten. Ask why the button moves down one row. Start at 37 each time and take away 1, 10 or 20 sticks.',
      'Tie sticks in groups of ten. Build 29 and add one. Ask what changed when you tied the new bundle. Make 36 and find the number just before 40. Move a toy from 98 to 101 and back to 97, saying each number.',
      'Mix up some shoes. Make pairs with 4, then 5, then 6 shoes. Ask which shoe needs a partner. Count the pairs aloud in twos. Start again with 4 shoes already packed. Say a number for your child to write on a pretend shelf. Compare two toy teams with a paper sign, then make a row of ten toys. Give any three toys a ribbon. Move the start to the right and give just the third toy a ribbon.',
    ],
    M05: [
      'Put 2 buttons beside 6 more. Ask your child to draw a dot for each button and write the sum. Later, put 7 toy passengers on a bus and let 2 more get on. Ask how many arrived and how many are on the bus now.',
      'Hide some of 9 buttons under a cup. Ask how many are hidden. Move one out and predict what is left. Later, put 2 buttons next to 7. Swap the groups and ask why the total stayed the same.',
      'Draw a box with two rows of five spaces. Put 9 buttons inside and 6 beside it. Ask how many to move to fill the box and how many will stay outside. Later, try 12 plus 8 with two boxes.',
      'Ask your child to tell a toy shop story for 6 plus 2. Later, put 6, 4 and 3 snacks on three plates. Ask which two plates make 10. Let your child tell a story for all three plates and explain the total.',
      'Put 4 buttons and 1 button on one plate. Put 2 and 3 on another. Ask why the plates match. Then use bundles of 10 sticks and loose sticks to check a market label for 14 plus 23. Ask what could happen if the label said 36.',
    ],
    M06: [
      'Put 7 buttons on a plate. Move 2 off and ask which buttons are left. Start again and take away all 7, then try taking away none. Later, lay out number cards from 0 to 10. Put a toy on 10 and move it back 4 spaces. Count each jump aloud.',
      'Line up 9 pens and 7 lids. Ask how many pens have no lid, then count everything together. Later, put 15 counters on a trail. Take away 7 by moving 5 first and then 2. Ask your child to show both jumps.',
      'Count 12 buttons. Hide some under a cup. Ask how many are hidden, then uncover them and join the two parts to check. Later, tell two stories with 8 toys and 4 toys. Ask your child to show what changes when 4 arrive or 4 leave.',
      'Make a set of 12 buttons in two colours. Hide one colour. Ask your child to find the hidden part, then write two adding and two taking-away sentences. Later, split 18 buttons two different ways and check by taking one part away.',
      'Set out 14 seeds. Compare adding none, taking none and taking all 14. Later, hide the starting number in a story. If 3 birds left and 8 stayed, ask your child to put them back and check by taking 3 away again.',
      'Make 20 with two groups of 8 and 12 counters. Say two addition facts and two subtraction facts. Play shop with 14 buttons as rolls. Sell 6 and say there are 9 left. Ask your child to fix your count and put the 6 back to check. Could you fill an order for 9 rolls after the sale?',
    ],
    M07: [
      'Fold a square in half twice. Colour one quarter and turn the paper. Later, make four equal parking spaces and share 12 toy cars among them. How many cars are in two spaces?',
      'Fold a paper pizza and give a toy one half. Later, fold a ribbon so the ends meet. Ask your child to put a flag at the fold and explain how both sides match.',
      'Hide the total under a cup. Make 3 equal handfuls and count them back together. Later, play shopkeeper. Cover one part of a picture and ask your child what is missing.',
      'Make pairs of socks and count the pairs. Later, share 8 blocks among 4 toys. Next, pack 4 blocks in each bag. Ask what the 2 counts each time.',
      'Put 3 buttons on each of 2 plates. Count all 6. Next time, share 6 between 2 toys, then pack 6 in pairs. Ask what the 3 counts each time. Later, share 8 between 2 toys and then among 4. Which share is half? Which is a quarter?',
      'Park 2, 4 and 3 toy cars in three rows. Move one car to make the rows match. Later, lay out 5 socks and give each a partner. Ask how many socks there are in all.',
      'Count shoes in pairs. Hide a pair and count again. Make 3 rows of 4 bottle tops. Turn the tray and ask what changed and what stayed the same.',
      'Arrange bottle tops in two rows of five. Pack ten counters into pairs and count the groups. Fold a strip twice, then point to one of the four equal pieces.',
    ],
    M08: [
      'Line up two spoons at one end. Ask which is longer. Measure each spoon with identical blocks that touch. Another day, try three straws and put them in order from shortest to longest.',
      'Compare a big empty box with a small full tin. Help your child lift each safely. Then fill two jugs with the same small cup. Ask which holds more and how they know.',
      'Ask your child to tell you what they do in the morning, afternoon, evening and at night. Mix up four pictures of their day. Ask what comes before and after lunch.',
      'Make paper coins for a pretend shop. Choose one currency at a time. Later, try making 6p in two ways. Ask why 5p and 1p buy the same toy as three 2p coins.',
      'Place a box or a toy cube on paper. Trace around one face and lift it away. Ask your child to name the solid and the drawing. Draw three shape treasures you find at home.',
      'Hop and clap in a pattern. Ask your child to continue it. Then pretend to be a robot. Let your child give you three steps to a toy. Another day, describe a route to the shop.',
      'Measure two objects from the same edge with equal blocks. Guess which of two safe objects feels heavier and check. Hunt for shapes at home or set up a pretend shop with one currency at a time.',
    ],
    M09: [
      'Line up bookmarks and draw a shorter one. Measure a toy and a shelf opening with the same blocks. Will the toy fit? Try a ruler from zero.',
      'Make three roads to a toy house. Follow each bend with string. Straighten the strings and count equal toy steps. How many steps does the shortest road save?',
      'Lift two safe objects, one in each hand. Guess which is heavier. Check on a balance, swap sides and look for a pair that stays level.',
      'Lift two light parcels and guess which feels heavier. Weigh each with matching blocks. Draw a balance for a pencil case. Label it with the block count.',
      'Draw three parcels and their block counts. Ask which goes in the bag last if the lightest goes first. Later, swap their places and try again.',
      'With a grown-up, mark half and a quarter on a straight cup or colour a paper jar. Ask how many equal cups fill each part.',
      'Choose a jug for a family drink. Count scoops over a sink or draw them. Next week, partly fill the jug and ask how many more scoops fit.',
    ],
    M10: [
      'Draw three events from your day. Hide one and act it out. Ask what happened earlier and later. Different families can have different routines.',
      'Make a week strip. Move a counter back one day and ahead one day. Find the same day next week. Later, try again from Sunday.',
      'Find a family date. Read the weekday, date, month and year. Find the same weekday next week. Later, try the last day of December.',
      'Time two jobs with the same timer. Draw the times and label the units. Ask which took longer. Use the practice times if you prefer.',
      'Make a clock with two paper strips of different lengths. Show a mealtime. Ask which hand tells the hour. Later, try 12 o’clock.',
      'Fold a paper circle in half. Move the long hand halfway round and the short hand halfway to the next number. Ask which hour it has just passed.',
      'Draw the hands for a music lesson. Ask a grown-up to read the time. Swap roles.',
      'Plan a pretend outing. Draw three clocks. Mix up the stops and ask someone to spot the mistake.',
    ],
    M11: [
      'Make a coin museum. Trace card coins on brown and white paper. Label both outlines. Turn a picture over and ask if its value changed.',
      'Draw ₦5, ₦10 and ₦20 cards. Turn each over and match its value. Swap two ₦50 cards for ₦100. Check what stayed the same.',
      'Trade one 10k play coin for two 5k play coins. Ask how the value stayed the same. Later, try making 20k two ways.',
      'Give two toys pretend prices. Pay for both with play coins. Keep the total at or below 25k. Later, put a ₦20 tag on one toy. Pay two ways with paper notes.',
      'Give three items different prices. Move the cheapest item. Ask which costs least now and how much cheaper it is than the most expensive one. Later, match both sides of ₦200, ₦500 and ₦1,000 notes. Take turns naming one to find.',
      'Give a toy a price. Lay out just enough play coins. Take one away. Ask how much more you need. Later, try 9k for a 7k toy. With play notes, raise the price from ₦10 to ₦15. How much more is needed?',
      'Take turns shopping with play coins. Give the wrong change for your child to fix. Check that price and change add up to the payment. Swap jobs and try paying ₦20 for a ₦15 toy.',
      'Share paper money between two toys. Invite two more and share the same money again. Compare what each toy gets. Ask your child to show one half and one quarter.',
      'Draw a shop. Hide a price on a receipt and swap roles. A week later, buy two things for 6k, pay 10k and share the change between two toys.',
      'Trace a coin or a card model on brown and white paper. Label the value and the unit. Make paper kobo coins for the historical shop and count up from the price to work out change.',
    ],
    M12: [
      'Label pretend wallets with ₦ and £, and write price tags that match. Compare the play money with the official examples in “Curriculum and resources”.',
    ],
    M13: [
      'Find a lid, a book cover and a square tile. Trace their outlines. Turn the paper. Ask which shape has four equal sides and four square corners.',
      'Cut out small and big paper shapes in two colours. Sort by shape, then by size. Another day, ask your child to pick all the small triangles and explain one piece they left out.',
      'Draw a bus together. Ask your child to name the shapes they used. Cut a paper square from corner to corner. Let your child turn the triangles to make the square again.',
      'Compare a Ludo die and a long carton. Find all six faces. On another day, trace two different faces of a carton. Match the outlines to the faces. Find another solid that could leave the same print.',
      'Make a low ramp with a book. Predict how a ball and a small box will move. Try a closed tin on its side, then stand it on a flat end on the table. Ask which way it could hold a light block.',
    ],
    M14: [
      'Hide a toy near a box. Ask where it is. Compare sitting on the box with holding the toy above it. Leave a gap the child can see. Put two toys inside and three outside. Move one inside. Ask what changed and why there are still five.',
      'Line up six toys. Ask your child to find the fourth from the right. Count again from the left. The same toy is third from that end. Start on the first toy on the left. Count two gaps to reach the third toy. Compare with five gaps to the last toy. How many extra steps?',
      'Mark the start. Move a toy van 4 squares left and 2 back. Stamp a dot for every move. Count the 6 dots, then measure the 2 squares from the start. Another day, face down and try a new route.',
      'Stand on a paper spot. Turn right a quarter. Ask how many more quarters will bring you back to face the same wall. Finish the turn and count walking steps. Another day, start with a half turn to the left.',
      'Point a pencil at 3 on a paper clock. Reach 12 both ways. Count the quarters and ask which way is shorter. Another day, compare both ways from 3 to 9.',
      'Draw a map with a pond. Give a friend a route with 2 steps, a turn and 1 step. Ask how many steps that makes. Another day, compare two safe paths to the same coin. How many steps can you save?',
    ],
    M15: [
      'Give four toys pretend ages. Ask each toy once and put matching ages together. How many toys answered? How many different ages did you find?',
      'Stand three toys on the floor beside a ruler. Record each height. Ask whether the tallest toy belongs to the group with the most toys.',
      'Put a button beside each spoon and each cup. Hide the objects. Ask someone to rebuild the set from the buttons.',
      'Give six toys a snack vote each. Draw one dot per vote. Keep a label for a snack nobody chose. Turn rows into columns.',
      'Make a toy graph with one extra dot. Ask your child to check each dot against a toy. Swap jobs.',
      'Use pretend votes to choose a family game. Switch one vote. Ask what changed and what stayed the same. Then add one new voter.',
    ],
    M16: [
      'Ask your child to show one story with dots and jumps. Ask which things changed and what the answer counts. Compare making rows with sharing equally. Hide some of 10 buttons. Ask how many are hidden and uncover them to check. At a toy picnic, test a mat with equal blocks, compare bags and jugs, set a clock and share paper sandwiches. Ask how you know the shares are fair. Make price tags and check change by adding it to the price. Use naira and kobo separately. Plan a birthday party with toy guests. Ask your child to show why the seats are enough.',
    ],
  },
  completionTitle: 'You’re a Number Explorer!',
  units,
  lessons,
  retryOrder: gradeOneRetryOrder,
  narration: {
    ...m01Narration,
    ...Object.fromEntries(Object.entries(gradeOneNarrationIndex).map(([prompt, id]) => [prompt, {
      cedar: `audio/grade-1-maths/${id}-cedar.m4a`,
      marin: `audio/grade-1-maths/${id}-marin.m4a`,
    }])),
    ...earlyNarration, ...studioNarration, ...shopNarration, ...partsWordsNarration, ...journeyNarration, ...labelNarration,
  },
  quizzes: [...countingReviews, ...operationsReviews, ...everydayReviews, ...shapesDataReviews],
  visuals: { digitStrokes, shapeTiles, toys },
};
