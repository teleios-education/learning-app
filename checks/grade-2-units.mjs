import assert from 'node:assert/strict';
import { seedTestLearner } from './account-preview.mjs';
import { gradeTwoMaths as course } from '../src/curriculum/grade-2-maths/index.js';
import { placeDigits } from '../src/features/lesson/activities/place-blocks.js';

export async function checkGradeTwoUnits(browser, url) {
  const context = await browser.newContext({ viewport: { width: 360, height: 780 }, isMobile: true });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(7500);
    await page.goto(new URL('?course=grade-2-maths', url).href);
    const firstUnit = course.lessons.filter(lesson => lesson.unitId === 'M01').map(lesson => lesson.id);
    await seedTestLearner(page, course.id, firstUnit);
    const click = selector => page.locator(selector).click();
    const next = () => click('#continue');
    const choose = value => click(`#answer-${value}`);
    const enter = async (id, value) => {
      await page.locator(`#${id} input`).fill(String(value));
      await click(`#${id} button`);
    };
    const paperGuide = async () => {
      await click('#paper-guide');
      await click('#paper-traced');
    };
    async function traceTwoHundred() {
      const pad = page.locator('#sign-guide');
      await pad.scrollIntoViewIfNeeded();
      const box = await pad.boundingBox();
      for (const [i, digit] of ['2', '0', '0'].entries()) {
        const point = ([x,y]) => [box.x + (i*120 + x*1.2)*box.width/360, box.y + y*box.height/100];
        for (const stroke of course.visuals.digitStrokes[digit]) {
          await page.mouse.move(...point(stroke[0]));
          await page.mouse.down();
          for (const p of stroke.slice(1)) await page.mouse.move(...point(p), {steps: 8});
          await page.mouse.up();
        }
      }
      assert.equal(await page.locator('#sign-memory').count(), 1);
    }
    const compareWriting = async () => {
      await click('#paper-memory');
      await click('#reveal-sign');
      await click('#accept-sign');
    };
    await click('#open-reviews');
    assert.equal(await page.getByRole('button', { name: 'Start ten-question review' }).count(), 0);
    await click('#review-close');
    let testedTraceLibrary = false;

    let testedDrag = false;
    async function playWorkshop(task) {
      const { kind, total, size, rows, step = 1 } = task;
      if (kind === 'build') {
        for (let i = task.start ?? 0; i < rows; i++) await click('#add-group');
        await choose(rows * size);
      } else if (kind === 'rotate') {
        assert.equal(await page.locator('.equal-array-row').count(), rows);
        await click('#rotate-tray');
        assert.equal(await page.locator('.equal-array-row').count(), size);
        await choose(size);
      } else if (kind === 'pair') {
        for (let i = 0; i < Math.floor(total / 2); i++) await click('#pair-items');
        assert.match(await page.locator('.group-workshop .frame-target').textContent(), new RegExp(`^${total % 2} `));
        await click(total % 2 ? '#choose-odd' : '#choose-even');
      } else if (kind === 'clock') {
        for (let i = 0; i < size; i++) await click('#clock-step');
        assert.equal(await page.locator('.highlighted-clock-mark').textContent(), String(size));
        await choose(size * 5);
      } else if (kind === 'pack') {
        for (let i = 0; i < total / size; i++) {
          assert.equal(await page.locator('.equal-array-row').count(), i);
          await click('#pack-group');
        }
        await choose(total / size);
      } else {
        const firstShare = page.locator('#share-place-0');
        if (kind === 'share' && !testedDrag) {
          const piece = page.locator('#share-piece');
          await page.locator('.share-workshop').scrollIntoViewIfNeeded();
          await piece.dragTo(firstShare);
          assert.equal(await firstShare.locator('small').textContent(), '1');
          testedDrag = true;
        } else {
          await firstShare.click();
        }
        for (let i = 0; i < total / size / step; i++) await click('#deal-round');
        assert.deepEqual(await page.locator('.share-drop small').allTextContents(),
          Array(size).fill(String(total / size) + (kind === 'pour' ? ' ml' : '')));
        await choose(total / size);
      }
    }

    let testedWrongShade = false;
    async function playFractions(task) {
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
      if (task.kind === 'shade') {
        if (!testedWrongShade) {
          await click('#check-fraction-parts');
          assert.match(await page.locator('.feedback').textContent(), /Shade one part/);
          assert.equal(await page.locator('#continue').count(), 0);
          testedWrongShade = true;
        }
        for (let i = 0; i < task.taken; i++) await click(`#mark-fraction-${task.parts - i - 1}`);
        assert.equal(await page.locator('[data-fraction-part][aria-pressed="true"]').count(), task.taken);
        await click('#check-fraction-parts');
      } else if (task.kind === 'overlay') {
        await click('#align-fractions');
        assert.equal(await page.locator('.fraction-alignment.aligned .fraction-strip').count(), 2);
        const [[a, b], [c, d]] = task.strips;
        await click(a * d === c * b ? '#same-fraction' : '#different-fraction');
      } else if (task.kind === 'order') {
        const cards = task.cards.map(([part, whole], index) => ({ index, size: part / whole }));
        cards.sort((left, right) => (task.reverse ? right.size - left.size : left.size - right.size)
          || right.index - left.index);
        for (const { index } of cards) await click(`#order-fraction-${index}`);
        assert.deepEqual(await page.locator('.fraction-reading-order li').allTextContents(),
          cards.map(({ index }) => task.cards[index].join('/')));
      } else {
        for (const point of task.stops) {
          const label = await page.locator(`#train-stop-${point}`).textContent();
          await click(`#train-stop-${point}`);
          assert.equal(await page.locator('.train-here small').textContent(), label);
        }
      }
    }

    // Generate a different set of denominations for the second valid payment.
    function* cashChoices(values, target, i = 0) {
      if (!target) { yield []; return; }
      if (i === values.length) return;
      const value = values[i];
      for (let count = Math.floor(target / value); count >= 0; count--) {
        for (const tail of cashChoices(values, target - count * value, i + 1)) {
          yield [...Array(count).fill(value), ...tail];
        }
      }
    }

    let triedDuplicate = false;
    async function playCash(task) {
      let target = task.target ?? task.paid - task.price;
      if (task.kind === 'shop') {
        await click('#basket-item-0');
        await click('#basket-item-1');
        await click('#basket-item-2');
        assert.match(await page.locator('.feedback').textContent(), /more than your ₦50 budget/);
        assert.equal(await page.locator('#basket-item-2').getAttribute('aria-pressed'), 'false');
        await click('#check-basket');
        await click(`#pay-cash-${task.paid}`);
        target = task.paid - task.items[0].price - task.items[1].price;
      }
      for (const _ of task.jumps ?? []) await click('#jump-change');
      const amounts = cashChoices(task.values, target);
      const put = async values => {
        for (const value of values) await click(`#add-cash-${value}`);
        await click('#check-cash');
      };
      const first = amounts.next().value;
      await put(first);
      if (task.ways) {
        if (!triedDuplicate) {
          await put([...first].reverse());
          assert.match(await page.locator('.feedback').textContent(), /same pieces as the first way/);
          for (let i = first.length - 1; i >= 0; i--) await click(`[data-remove-cash="${i}"]`);
          triedDuplicate = true;
        }
        await put(amounts.next().value);
      }
      if (task.kind !== 'bundle') {
        const receipt = await page.locator('.money-price').textContent();
        assert.match(receipt, /\+.*=/);
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    }

    let testedOverlap = false;
    async function playMeasurements(task) {
      if (task.kind === 'lay') {
        for (const size of task.sizes) {
          for (let i = 0; i < task.length / size; i++) await click('#lay-measure-unit');
          await choose(task.length / size);
        }
      } else if (task.kind === 'ruler') {
        for (let i = 0; i < Math.abs(task.offset); i++) {
          assert.equal(await page.locator('#continue').count(), 0);
          await click(task.offset > 0 ? '#shift-ruler-left' : '#shift-ruler-right');
        }
        assert.match(await page.locator('.measurement-diagram').getAttribute('aria-label'), /Zero lines up/);
        await choose(Math.round(task.length));
      } else if (task.kind === 'garden' || task.kind === 'balance') {
        await click(task.kind === 'garden' ? '#overlay-garden' : '#weigh-both');
        await click(task.kind === 'garden' ? `#garden-area-${task.correct}` : `#balance-weight-${task.correct}`);
      } else if (task.kind === 'tiles') {
        let total = 0;
        for (const [i,row] of task.rows.entries()) for (const [j,cell] of [...row].entries()) {
          if (cell === '0') continue;
          await click(`#floor-${i}-${j}`);
          total++;
          if (!testedOverlap) {
            await click(`#floor-${i}-${j}`);
            assert.match(await page.locator('.feedback').textContent(), /already has a tile/);
            assert.equal(await page.locator('.floor-filled').count(), 1);
            testedOverlap = true;
          }
        }
        await choose(total);
      } else if (task.kind === 'arrange' || task.kind === 'cups') {
        const items = task.items ?? task.vessels;
        if (task.kind === 'cups') for (const [index, item] of items.entries()) {
          for (let i = 0; i < item.value; i++) await click(`#pour-measure-${index}`);
        }
        const ordered = items.map(({ value },i) => [value,i]).sort(([a],[b]) => task.reverse ? b-a : a-b);
        for (const [,i] of ordered) await click(`#measure-order-${i}`);
      } else {
        if (task.zero) await click('#zero-measure-scale');
        if (task.movement) for (let i = task.start; i < task.reading; i += task.movement) await click('#raise-measure-mark');
        const reading = task.start + Math.round((task.reading - task.start) / task.step) * task.step;
        if (reading !== task.reading) assert.match(await page.locator('.measurement-diagram').getAttribute('aria-label'), new RegExp(`closer to ${reading}\\.`));
        await choose(reading);
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    }

    let testedClockDrag = false;
    let testedHalfPast = false;
    async function playTime(task) {
      const { kind } = task;
      if (kind === 'clock') {
        const long = task.minute / 5 || 12;
        if (!testedClockDrag) {
          await page.locator('#select-long').dragTo(page.locator(`#time-dial-${long}`));
          assert.match(await page.locator('.lesson-clock').getAttribute('aria-label'), new RegExp(`Long hand points to ${long}`));
          testedClockDrag = true;
        } else await click(`#time-dial-${long}`);
        await click('#select-short');
        await click(`#time-dial-${task.hour}`);
        if (task.minute === 30 && !testedHalfPast) {
          await click('#check-time-hands');
          assert.match(await page.locator('.feedback').textContent(), /move it towards the next hour/);
          assert.equal(await page.locator('#continue').count(), 0);
          testedHalfPast = true;
        }
        for (let i = 0; i < task.minute / 5; i++) await click('#short-step-forward');
        await click('#check-time-hands');
        assert.equal(await page.locator('.time-studio .sum-equation').textContent(), `${task.hour}:${String(task.minute).padStart(2,'0')}`);
      } else if (kind === 'week') {
        for (const day of ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']) await click(`#week-card-${day}`);
      } else if (kind === 'neighbour') {
        await click(`#weekday-${task.today + (task.direction === 'after' ? 1 : -1)}`);
      } else {
        const interval = kind === 'day' ? 2 : (task.end-task.start)/5;
        for (let i = 0; i < interval; i++) await click('#time-step');
        await choose(kind === 'day' ? 24 : task.end-task.start);
      }
    }

    async function playGeometry(task) {
      const { kind } = task;
      if (kind === 'name') {
        await click('#turn-lab-shape');
        await click(`#shape-answer-${task.shape}`);
      } else if (kind === 'sort') {
        for (const card of task.cards) await click(`#shape-bin-${card.group}`);
      } else if (kind === 'print') {
        await click('#stamp-shape');
        assert.equal(await page.locator('.face-paper svg').count(), 1);
        await click(`#face-answer-${task.face}`);
      } else {
        if (kind === 'triangle') for (const i of [0,1,2]) await click(`#geo-mark-${i}`);
        if (kind === 'corners') {
          const points = task.shape === 'rightTriangle' ? [1] : [0,1,2,3];
          for (const i of points) await click(`#geo-mark-${i}`);
        }
        if (kind === 'mirror-line') for (let i = 1; i < task.rows[0].length/2; i++) await click('#mirror-axis-right');
        if (kind === 'mirror') for (const [i,row] of task.rows.entries()) {
          for (const [j,cell] of [...row].reverse().entries()) if (cell === '1') await click(`#mirror-cell-${i}-${j}`);
        }
        if (kind === 'box') {
          await click('#turn-lab-shape');
          for (let i = 0; i < { faces:6,edges:12,vertices:8 }[task.feature]; i++) await click(`#geo-mark-${i}`);
        }
        await click('#check-geometry');
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    }

    let testedTileDrag = false;
    async function playRotatedPattern(task) {
      const expected = task.motif ?? ['up','right','square'];
      for (const [i,tile] of task.tiles.entries()) {
        if (tile !== null) continue;
        const id = `#pattern-tile-${expected[i % expected.length]}`;
        if (!testedTileDrag) {
          await page.locator(id).dragTo(page.locator('[data-basket="pattern-slot"]'));
          testedTileDrag = true;
        } else await click(id);
      }
      await click('#pattern-check');
      await choose(expected.length);
    }

    async function playRoute(task) {
      const code = task.kind === 'code';
      const selector = command => `#robot-choice-${task.options.findIndex(option => option.turn === command.turn
        && option.move === command.move && option.steps === command.steps)}`;
      if (code && task.starter?.length) {
        await click('#robot-run');
        await click('#robot-next');
        assert.match(await page.locator('.feedback').textContent(), /stopped away from the parcel/);
        await click('#robot-clear');
      }
      const commands = code ? task.plan : task.route;
      for (const command of commands) await click(selector(command));
      if (code) {
        await click('#robot-run');
        assert.match(await page.locator('.feedback').textContent(), /turned in its own square/);
        for (let i = 1; i < commands.length; i++) await click('#robot-next');
      }
      const {x,y,facing} = task.goal;
      assert.match(await page.locator('.robot-current').getAttribute('aria-label'),
        new RegExp(`^Row ${y+1}, column ${x+1}.*facing ${['up','right','down','left'][facing]}`));
    }

    async function playCompass(task) {
      const start = ['up','right','down','left'].indexOf(task.start);
      const turn = task.direction === 'clockwise' ? task.quarters : -task.quarters;
      await choose((start + turn + 4) % 4);
      for (let i = 0; i < task.quarters; i++) await click(`#turn-${task.direction}`);
      await click('#check-turn');
    }

    async function playData(task) {
      if (task.kind === 'survey') {
        await click(`#survey-question-${task.questionIndex}`);
        for (const group of task.cards) await click(`#survey-group-${group}`);
        await choose(task.cards.length);
      } else if (task.kind === 'tally') {
        for (const card of task.cards) await click('#add-data-tally');
        assert.ok(await page.locator('.tally-five').count() > 0);
        for (const [, , count] of task.rows) await enter('data-entry', count);
      } else if (task.kind === 'question') {
        await click('#question-group-1');
        assert.match(await page.locator('#instruction').textContent(), new RegExp(task.rows[1][0]));
        await choose(task.rows[1][2]);
      } else {
        for (const [i,[, , count]] of task.rows.entries()) {
          for (let j = 0; j < count / task.key; j++) await click(`#data-add-${i}`);
        }
        if (task.kind === 'blocks') assert.equal(await page.locator('.vote-filled').count(),
          task.rows.reduce((total,row) => total + row[2], 0));
        await click('#check-data-chart');
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    }

    async function playRound(task, defaultType) {
      const type = task.activityType ?? defaultType;
      if (type === 'rotated-pattern') {
        await playRotatedPattern(task);
      } else if (type === 'robot-route') {
        await playRoute(task);
      } else if (type === 'robot-turns') {
        await playCompass(task);
      } else if (type === 'data-workshop') {
        await playData(task);
      } else if (type === 'time-studio') {
        await playTime(task);
      } else if (type === 'geometry-lab') {
        await playGeometry(task);
      } else if (type === 'measurement-station') {
        await playMeasurements(task);
      } else if (type === 'cash-counter') {
        await playCash(task);
      } else if (type === 'fraction-workshop') {
        await playFractions(task);
      } else if (type === 'group-workshop') {
        await playWorkshop(task);
      } else if (type === 'sign-studio') {
        if (task.route) {
          for (const [i, sign] of task.route.entries()) {
            if (i && sign.setStart) await click('#start-next-set');
            if (i === 1 && !testedTraceLibrary) {
              await page.reload();
              await page.getByRole('button', { name: 'Let’s play' }).click();
              assert.equal(await page.locator('.trace-target strong').textContent(), String(sign.number));
              await click('#open-sign-library');
              await enter('sign-library-form', 200);
              assert.equal(await page.locator('.trace-target strong').textContent(), '200');
              await traceTwoHundred();
              await compareWriting();
              await click('#resume-signs');
              assert.equal(await page.locator('.trace-target strong').textContent(), String(sign.number));
              testedTraceLibrary = true;
            }
            await paperGuide();
            if (sign.write) await compareWriting();
          }
          await click('#complete-signs');
        } else {
          await paperGuide();
          await compareWriting();
        }
      } else if (type === 'compare-signs') {
        const [left, right] = task.pair;
        await click(`#sign-${left < right ? 0 : left === right ? 1 : 2}`);
      } else if (type === 'number-sequences') {
        const ordered = task.numbers && [...task.numbers].sort((a,b) => task.reverse ? b-a : a-b);
        for (const value of ordered ?? task.path.slice(1)) {
          if (task.write) await enter('sequence-entry', value);
          else await choose(value);
        }
        if (task.writeOrder) await enter('sequence-entry', ordered.join(', '));
      } else if (type === 'place-value-lab') {
        for (const [i, count] of placeDigits(task.target).entries()) {
          for (let j = 0; j < count; j++) await click(`#place-add-${i}`);
        }
        await click('#check-place-build');
      } else if (type === 'column-calculation') {
        const { a, b, operation } = task;
        const result = operation === '+' ? a+b : a-b;
        const digits = [...String(result).padStart(Math.max(String(a).length, String(b).length), '0')].reverse();
        for (const digit of digits) {
          if (await page.locator('#column-trade').count()) {
            await click('#column-trade');
            assert.match(await page.locator('.feedback').textContent(), /After the trade/);
          }
          await enter('column-entry', digit);
        }
        assert.match(await page.locator('.feedback').textContent(), new RegExp(`= ${result}\\.`));
      } else {
        for (const card of task.steps ?? [task]) {
          for (let i = 0; i < (card.move ?? 0); i++) await click('#move-practice-piece');
          if (card.options) await click(`#practice-option-${card.options.indexOf(card.answer)}`);
          else await enter('practice-entry', card.answer);
        }
      }
      await next();
    }

    const newLessons = course.lessons.filter(lesson => lesson.unitId !== 'M01');
    for (const [i, lesson] of newLessons.entries()) {
      await page.getByRole('heading', { name: lesson.title, exact: true }).waitFor();
      await page.getByRole('button', { name: 'Let’s play' }).click();
      for (const task of [...lesson.guided, ...lesson.check]) await playRound(task, lesson.type);
      if (lesson.id === 'G2-M05-L05') {
        await click('#open-reviews');
        assert.equal(await page.getByRole('button', { name: 'Start ten-question review' }).count(), 2);
        await click('#review-close');
      }
      if (lesson.id === 'G2-M07-L05') {
        await click('#open-reviews');
        assert.equal(await page.getByRole('button', { name: 'Start ten-question review' }).count(), 3);
        assert.match(await page.getByText('Finish M07 and M08 to open this review.').textContent(), /M07 and M08/);
        await click('#review-close');
      }
      if (lesson.id === 'G2-M09-L04') {
        await click('#open-reviews');
        assert.equal(await page.getByRole('button', { name: 'Start ten-question review' }).count(), 4);
        assert.equal(await page.getByText('Finish M09 and M10 to open this review.').count(), 1);
        await click('#review-close');
      }
      if (lesson.id === 'G2-M11-L05') {
        await click('#open-reviews');
        assert.equal(await page.getByRole('button', { name: 'Start ten-question review' }).count(), 5);
        assert.equal(await page.getByText('Finish M11 and M12 to open this review.').count(), 1);
        await click('#review-close');
      }
      if (lesson.id === 'G2-M13-L06') {
        await click('#open-reviews');
        assert.equal(await page.getByRole('button', { name: 'Start ten-question review' }).count(), 6);
        assert.equal(await page.getByText('Finish M13 and M14 to open this review.').count(), 1);
        await click('#review-close');
      }
      if (lesson.id === 'G2-M15-L04') {
        await click('#open-reviews');
        assert.equal(await page.getByRole('button', { name: 'Start ten-question review' }).count(), 7);
        assert.equal(await page.getByText('Finish M15 and M16 to open this review.').count(), 1);
        await click('#review-close');
      }
      if (i < newLessons.length - 1) await click('[data-action="next"]');
    }
    assert.equal(await page.locator('#unit-progress').textContent(), '6 / 6 done');
    await page.reload();
    assert.match(await page.locator('#instruction').textContent(), /You finished all 16 units of Grade 2 Maths/);
    await click('#open-reviews');
    const startFirst = () => page.getByRole('button', { name: 'Start ten-question review' }).first().click();
    assert.equal(await page.getByRole('button', { name: 'Start ten-question review' }).count(), 8);

    async function playReview(quiz, wrongFirst = false) {
      const variants = await page.evaluate(([id]) => JSON.parse(localStorage.getItem(`teleios:recent-quiz:grade-2-maths:${id}`)), [quiz.id]);
      async function respond(item, wrong) {
        if (item.options) {
          const value = wrong ? item.options.find(option => option !== item.answer) : item.answer;
          await page.locator('#review-dialog').getByRole('button', { name: String(value), exact: true }).click();
        } else {
          await page.locator('#review-answer').fill(String(wrong ? '10000' : item.answer));
          await click('#review-content form button');
        }
      }
      for (const [i, variant] of variants.entries()) {
        const item = quiz.slots[i][variant];
        if (item.numeral !== undefined) {
          await page.getByRole('button', { name: 'I traced it on paper' }).click();
          await page.getByRole('button', { name: 'Use paper instead' }).click();
          await page.getByRole('button', { name: 'Compare my number' }).click();
          await page.getByRole('button', { name: 'My number matches' }).click();
        } else {
          if (item.options) await respond(item, wrongFirst && i === 0);
          else {
            await page.locator('#review-answer').fill(String(wrongFirst && !i ? '1' : item.answer));
            await click('#review-content form button');
          }
          if (item.followUp) await respond(item.followUp, false);
        }
        await page.locator('#review-dialog').getByRole('button', { name: 'Continue', exact: true }).click();
      }
      return variants;
    }

    await startFirst();
    const first = await playReview(course.quizzes[0]);
    assert.match(await page.locator('#review-content').textContent(), /You scored 10 out of 10Best score: 10 \/ 10/);
    await page.getByRole('button', { name: 'Try new questions' }).click();
    const second = await playReview(course.quizzes[0], true);
    assert.ok(second.every((value, i) => value !== first[i]));
    assert.match(await page.locator('#review-content').textContent(), /You scored 9 out of 10Best score: 10 \/ 10/);
    await page.getByRole('button', { name: 'All reviews' }).click();
    await page.getByRole('button', { name: 'Start ten-question review' }).last().click();
    const abandoned = new Promise((resolve, reject) => page.once('dialog', async prompt => {
      try {
        assert.match(prompt.message(), /progress on this attempt will be lost/);
        await prompt.accept();
        resolve();
      } catch (error) { reject(error); }
    }));
    await click('#review-close');
    await abandoned;
    await page.reload();
    await click('#open-reviews');
    assert.equal(await page.getByText('Best score: 10 / 10', {exact:true}).count(), 1);
    await page.getByRole('button', { name: 'Start ten-question review' }).nth(1).click();
    await playReview(course.quizzes[1]);
    assert.match(await page.locator('#review-content').textContent(), /You scored 10 out of 10Best score: 10 \/ 10/);
    await page.getByRole('button', { name: 'All reviews' }).click();
    await page.getByRole('button', { name: 'Start ten-question review' }).nth(2).click();
    await playReview(course.quizzes[2]);
    assert.match(await page.locator('#review-content').textContent(), /You scored 10 out of 10Best score: 10 \/ 10/);
    await page.getByRole('button', { name: 'All reviews' }).click();
    await page.getByRole('button', { name: 'Start ten-question review' }).nth(3).click();
    const firstFractions = await playReview(course.quizzes[3]);
    assert.match(await page.locator('#review-content').textContent(), /You scored 10 out of 10Best score: 10 \/ 10/);
    await page.getByRole('button', { name: 'Try new questions' }).click();
    const secondFractions = await playReview(course.quizzes[3], true);
    assert.ok(secondFractions.every((value, i) => value !== firstFractions[i]));
    assert.match(await page.locator('#review-content').textContent(), /You scored 9 out of 10Best score: 10 \/ 10/);
    await page.getByRole('button', { name: 'All reviews' }).click();
    await page.getByRole('button', { name: 'Start ten-question review' }).nth(4).click();
    const firstMoney = await playReview(course.quizzes[4]);
    assert.match(await page.locator('#review-content').textContent(), /You scored 10 out of 10Best score: 10 \/ 10/);
    await page.getByRole('button', { name: 'Try new questions' }).click();
    const secondMoney = await playReview(course.quizzes[4], true);
    assert.ok(secondMoney.every((value, i) => value !== firstMoney[i]));
    assert.match(await page.locator('#review-content').textContent(), /You scored 9 out of 10Best score: 10 \/ 10/);
    await page.getByRole('button', { name: 'All reviews' }).click();
    await page.getByRole('button', { name: 'Start ten-question review' }).nth(5).click();
    const firstMeasurements = await playReview(course.quizzes[5]);
    assert.match(await page.locator('#review-content').textContent(), /You scored 10 out of 10Best score: 10 \/ 10/);
    await page.getByRole('button', { name: 'Try new questions' }).click();
    const secondMeasurements = await playReview(course.quizzes[5], true);
    assert.ok(secondMeasurements.every((value, i) => value !== firstMeasurements[i]));
    assert.match(await page.locator('#review-content').textContent(), /You scored 9 out of 10Best score: 10 \/ 10/);
    await page.getByRole('button', { name: 'All reviews' }).click();
    await page.getByRole('button', { name: 'Start ten-question review' }).nth(6).click();
    const firstClockShapes = await playReview(course.quizzes[6]);
    assert.match(await page.locator('#review-content').textContent(), /You scored 10 out of 10Best score: 10 \/ 10/);
    await page.getByRole('button', { name: 'Try new questions' }).click();
    const secondClockShapes = await playReview(course.quizzes[6], true);
    assert.ok(secondClockShapes.every((value, i) => value !== firstClockShapes[i]));
    assert.match(await page.locator('#review-content').textContent(), /You scored 9 out of 10Best score: 10 \/ 10/);
    await page.getByRole('button', { name: 'All reviews' }).click();
    await page.getByRole('button', { name: 'Start ten-question review' }).nth(7).click();
    const firstPatternData = await playReview(course.quizzes[7]);
    assert.match(await page.locator('#review-content').textContent(), /You scored 10 out of 10Best score: 10 \/ 10/);
    await page.getByRole('button', { name: 'Try new questions' }).click();
    const secondPatternData = await playReview(course.quizzes[7], true);
    assert.ok(secondPatternData.every((value, i) => value !== firstPatternData[i]));
    assert.match(await page.locator('#review-content').textContent(), /You scored 9 out of 10Best score: 10 \/ 10/);
    await page.reload();
    await click('#open-reviews');
    assert.equal(await page.getByText('Best score: 10 / 10', { exact: true }).count(), 8);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}
