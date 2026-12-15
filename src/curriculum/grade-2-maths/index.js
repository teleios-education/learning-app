import { m01 } from './m01.js';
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
import { digitStrokes } from '../grade-1-maths/visuals.js';
import { gradeTwoReviews } from './reviews.js';

export const gradeTwoMaths = {
  id: 'grade-2-maths',
  grade: 2,
  subject: 'Maths',
  lessons: [...m01, ...m02, ...m03, ...m04, ...m05, ...m06, ...m07, ...m08, ...m09, ...m10, ...m11, ...m12, ...m13, ...m14, ...m15, ...m16],
  visuals: { digitStrokes },
  quizzes: gradeTwoReviews,
  units: [
    { id: 'M01', title: 'Counting and place value', celebration: 'You counted to 200 and showed numbers in different ways!' },
    { id: 'M02', title: 'Number order and counting steps', celebration: 'You ordered numbers, wrote shop signs and counted in steps!' },
    { id: 'M03', title: 'Addition facts and methods', celebration: 'You joined groups, traded tens and added to hundreds!' },
    { id: 'M04', title: 'Subtraction and missing numbers', celebration: 'You solved missing numbers and used addition to check subtraction!' },
    { id: 'M05', title: 'Multiplication and fact fluency', celebration: 'You made equal groups and multiplied by two, five and ten!' },
    { id: 'M06', title: 'Division and equal sharing', celebration: 'You shared equally and checked division with multiplication!' },
    { id: 'M07', title: 'Finding fractions', celebration: 'You made equal parts and found halves, thirds and quarters!' },
    { id: 'M08', title: 'Equivalent and ordered fractions', celebration: 'You matched equal fractions, arranged ribbons and drove the train to ten!' },
    { id: 'M09', title: 'Nigerian money', celebration: 'You counted naira and kobo and ran a market on a ₦50 budget!' },
    { id: 'M10', title: 'Pounds and pence', celebration: 'You made prices in different ways and gave the right change!' },
    { id: 'M11', title: 'Length, height and area', celebration: 'You measured ribbons and bridges and covered floors with equal tiles!' },
    { id: 'M12', title: 'Weight, capacity and temperature', celebration: 'You weighed fruit, filled containers and read a thermometer!' },
    { id: 'M13', title: 'Time, clocks and the week', celebration: 'You set clocks, timed trips and put the week in order!' },
    { id: 'M14', title: 'Flat and solid shapes', celebration: 'You made mirror pictures and counted faces, edges and corners!' },
    { id: 'M15', title: 'Patterns, position and turns', celebration: 'You made repeating tiles, read a map and programmed a robot!' },
    { id: 'M16', title: 'Data collection, displays and interpretation', celebration: 'You ran a survey, built charts and made a decision using data!' },
  ],
  homeReferences: [
    { label: 'Nigerian coins and notes from the Central Bank of Nigeria', url: 'https://www.cbn.gov.ng/currency/legaltender.html' },
    { label: 'British coin denominations from The Royal Mint', url: 'https://www.royalmint.com/collect/collector-resources/uk-coin-mintage-figures/' },
  ],
  homeGuide: {
    M01: [
      'Make paper seeds and put ten in each envelope. Count across 99 to 100 and across 199 to 200. Swap ten envelopes for a hundred card.',
      'Write number words on pretend envelopes and match them to numeral cards. Swap roles and write a new address.',
      'Give your child 34 with bundles and loose counters. Ask them to trade one ten, show that they still have 34, then take away six.',
      'Stretch a string across a table. Mark 0, 50 and 100. Ask your child to place 72 near the right spot, then check it with a closer scale.',
    ],
    M02: [
      'Write shelf labels on cards and arrange them both ways. Pick four to six numbers to trace and write a couple from memory. Put a peg on the number chart to mark where to start next time.',
      'Use a pretend delivery van to count in twos, threes, fives or tens. Start the tens route at a number like 7 and see which digit stays the same.',
    ],
    M03: [
      'Make a toy warehouse with paper parcels. Pack them in groups of ten and trade a bundle for loose parcels when you need more ones.',
    ],
    M04: [
      'Tell a pantry story with two changes. Write one number sentence for what came in, then another for what went out.',
    ],
    M05: [
      'Arrange paper rolls or blocks in equal rows. Say the repeated addition and multiplication. Turn the tray and ask what stays the same.',
    ],
    M06: [
      'Share paper snacks between toy plates, then pack the same total into bags of a fixed size. Ask what the division answer counts each time.',
      'Fill two cups equally from 50 ml of water. Estimate first, then check how many millilitres are in each cup.',
    ],
    M07: [
      'Fold two equal paper strips into halves and quarters. Colour one half and two quarters, then line up the ends to compare.',
    ],
    M08: [
      'Draw a train line on paper with four equal steps between whole numbers. Move a toy train in half or quarter steps and name each stop.',
    ],
    M09: [
      'Put pretend prices on a few items. Give your child a ₦50 play note and ask them to pick two items, work out the cost and give change.',
    ],
    M10: [
      'Make a toy café menu using either pounds or pence. Ask your child to build one price using two different sets of coins.',
    ],
    M11: [
      'Measure the same table with your hand span and your child’s. Use a centimetre ruler to check why the span counts can differ.',
    ],
    M12: [
      'Use the same cup to fill a tall jar and a wide tub. Guess which will hold more, count the cupfuls and write the results.',
      'Read the room temperature together. Ask your child to show what each tick represents and point to the mark closest to the reading.',
    ],
    M13: [
      'Make a paper clock with independently moving hands. Choose a family activity and show when it starts.',
      'Plan the next week on a Sunday-first calendar. Find the day before a Sunday and the day after a Saturday.',
    ],
    M14: [
      'Trace flat faces of a tin, a die and a box onto paper. Talk about which flat shapes the faces make.',
    ],
    M15: [
      'Mark a few squares on paper and take turns giving a toy directions. Try turning the toy without moving it into a new square.',
    ],
    M16: [
      'Take a family vote and use tally marks to record it. Show the votes as pictures or towers of blocks and use the counts to choose an activity.',
    ],
  },
};
