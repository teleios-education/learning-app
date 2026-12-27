import { quarterQuest, fourPieces } from './quarters.js';
import { halfWhole, halfwayHelpers } from './halves.js';
import { groupChecks, storyClues } from './group-checks.js';
import { partyBags, divisionStories } from './party-bags.js';
import { groupStories, fairPicnic } from './group-stories.js';
import { countGroups, muffins } from './group-counting.js';
import { matchGroups, doubleTrouble } from "./equal-groups.js";

export const m07Outline = [
  matchGroups, doubleTrouble,
  countGroups, muffins,
  groupStories, fairPicnic,
  partyBags, divisionStories,
  groupChecks, storyClues,
  halfWhole, halfwayHelpers,
  quarterQuest, fourPieces,
];

// Only playable lessons participate in unlocks, reviews and saved progress.
export const m07 = m07Outline.filter(lesson => !lesson.planned);
