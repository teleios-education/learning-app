import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
import { createActivityRegistry } from '../src/features/lesson/activities/index.js';

test('Grade 1 introductions, recorded round openings and review variants have both voices', () => {
  const { lessons, quizzes, narration, visuals } = gradeOneMaths;
  const prompts = new Set();

  for (const lesson of lessons) {
    prompts.add(lesson.narration ?? `${lesson.intro} ${lesson.model}`);
    for (const phase of ['guided', 'check', 'retry']) {
      for (const [round, task] of lesson[phase].entries()) {
        // After the tying demonstration, Bundle of Ten reads the live instruction.
        if (lesson.type === 'bundle-ten' && !task.tie) continue;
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

  for (const prompt of prompts) assert.ok(Object.hasOwn(narration, prompt), `Missing narration for ${prompt}`);
  for (const [prompt, tracks] of Object.entries(narration)) {
    assert.deepEqual(Object.keys(tracks).sort(), ['cedar', 'marin'], prompt);
    for (const file of Object.values(tracks)) {
      const audio = readFileSync(new URL('../src/' + file, import.meta.url));
      assert.ok(audio.length > 1000 && audio.toString('ascii', 4, 8) === 'ftyp', file);
    }
  }
});
