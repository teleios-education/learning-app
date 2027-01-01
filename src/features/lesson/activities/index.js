import {createMarketMission} from './market-mission.js';
import {createPartyMission} from './party-mission.js';
import {createShapeDrawing} from './shape-drawing.js';
import {createShapeBuilder} from './shape-builder.js';
import { createFlatStudio } from './flat-studio.js';
import { createBritishMoney } from './british-money.js';
import { createClockReading } from './clock-reading.js';
import { createCapacity } from './capacity.js';
import { createWeighing } from './weighing.js';
import { createPaths } from './measure-paths.js';
import { createPans } from './compare-pans.js';
import { createLongShort } from './long-short.js';
import { createQuarters } from './quarters.js';
import { createHalves } from './halves.js';
import { createGroupChecks, createStoryClues } from './group-checks.js';
import { createPartyBags, createDivisionStories } from './party-bags.js';
import { createGroupStories, createFairPicnic } from './group-stories.js';
import { createGroupCounting } from './group-counting.js';
import { createEqualGroups } from './equal-groups.js';
import { createFactKeys, createTeenParts } from './family-parts.js';
import { createMystery } from './mystery-box.js';
import { createDetectives } from './detectives.js';
import { createDifference } from './difference.js';
import { createTrail } from './take-away-trail.js';
import { createDuckPond } from './duck-pond.js';
import { createBackwardRocket } from './backward-rocket.js';
import { createTranslator } from './equation-translator.js';
import { createMarketTotals } from './market-totals.js';
import { createStoryShop } from './story-shop.js';
import { createSnackTrays } from './snack-trays.js';
import { createMakeTen } from './make-ten.js';
import { createMagic } from './magic.js';
import { createRocketSums } from './rocket-sums.js';
import { createFirstSums } from './first-sums.js';
import { createTeamScores } from './team-scores.js';
import { createToyRace } from './toy-race.js';
import { createPatternPath } from './pattern-path.js';
import { createShelfBridge } from './shelf-bridge.js';
import { createRocket } from './rocket.js';
import { createCity } from './number-city.js';
import { createSockPairs } from './sock-pairs.js';
import { createNumberMoves } from './number-moves.js';
import { createStickStreet } from './stick-street.js';
import { createRabbitHops } from './rabbit-hops.js';
import { createTeenJourney } from './teen-journey.js';
import { createNumberParts } from './number-parts.js';
import { createCompareDeliveries, createParcelAddress } from './depot.js';
import { createTreasure } from './treasure.js';
import { createParcelRows } from './parcel-rows.js';
import { createZero } from './empty-nest.js';
import { createTwoPlates } from './two-plates.js';
import { createCompareRows } from './pair-models.js';
import { createComparePairs } from './compare-pairs.js';
import { createFirstWords } from './first-words.js';
import { createStarCard } from './star-card.js';
import { createShellCard } from './shell-card.js';
import { createRuleSort, createSpread } from './first-steps.js';
import { createPicnic } from './picnic.js';
import { createCountingActivities } from './counting.js';
import { createBundleTen } from './bundle-ten.js';
import { createCompareSigns } from './compare-signs.js';
import { createNumberNotation } from './number-notation.js';
import { createNumberSteps } from './number-steps.js';
import { createPatternParade } from './pattern-parade.js';
import { createLength, createWeightCapacity } from './first-measures.js';
import { createDayAdventure, createMiniMarket } from './day-market.js';
import { createShapeSafari } from './shape-safari.js';
import { createHomeMap } from './home-map.js';
import { createEverydayMaths } from './everyday-maths.js';
import { createMeasureRoom } from './measure-room.js';
import { createMeasureLab } from './measure-lab.js';
import { createDurationLab } from './duration-lab.js';
import { createCalendarTrail } from './time-lab.js';
import { createClockWorkshop } from './clock-workshop.js';
import { createKoboChange } from './kobo-counter.js';
import { createKoboMarket } from './kobo-market.js';
import { createKoboShares } from './kobo-maths.js';
import { createMoneyPayment } from './money-payment.js';
import { createKoboShop } from './kobo-shop.js';
import { createCoinStudio } from './coin-studio.js';
import { createMoneyRecognition } from './money-recognition.js';
import { createOperations } from './operations.js';
import { createEquationWorkshop } from './equation-workshop.js';
import { createShopCheck } from './stock-activities.js';
import { createSharingActivities } from './sharing.js';
import { createEqualArrays } from './equal-arrays.js';
import { createToyPositions } from './toy-positions.js';
import { createRollSlide } from './roll-slide.js';
import { createSolidWorkshop } from './solid-workshop.js';
import { createShapeStudio } from './shape-studio.js';
import { createToyDelivery } from './toy-delivery.js';
import {createClockRobot} from './clock-robot.js';
import {createTreasureMap} from './treasure-map.js';
import { createRobotTurns } from './robot-turns.js';
import { createSurveyCards } from './survey-cards.js';
import { createMathsModel } from './maths-model.js';
import { createNumberMystery } from './number-mystery.js';
import { createPicnicMeasure } from './picnic-measure.js';
import { createTracing } from './tracing.js';
import { createPlaceValueLab } from './place-value-lab.js';
import { createNumberLineLab } from './number-line-lab.js';
import { createNumberSequences } from './number-sequences.js';
import { createSignStudio } from './sign-studio.js';
import { createColumnCalculation } from './column-calculation.js';
import { createMathPractice } from './math-practice.js';
import { createGroupWorkshop } from './group-workshop.js';
import { createFractionWorkshop } from './fraction-workshop.js';
import { createCashCounter } from './cash-counter.js';
import { createMeasurementStation } from './measurement-station.js';
import { createTimeStudio } from './time-studio.js';
import { createGeometryLab } from './geometry-lab.js';
import { createRobotRoute } from './robot-route.js';
import { createRotatedPattern } from './rotated-pattern.js';
import { createDataWorkshop } from './data-workshop.js';

const activityFamilies = [
  { types: ['teen-bus','number-path'], create: createTeenJourney },
  { types: ['parcel-rows'], create: createParcelRows },
  { types: ['zero'], create: createZero },
  { types: ['number-parts'], create: createNumberParts },
  { types: ['two-plates'], create: createTwoPlates },
  { types: ['compare-rows'], create: createCompareRows },
  { types: ['compare-pairs'], create: createComparePairs },
  { types: ['stick-street'], create: createStickStreet },
  { types: ['team-scores'], create: createTeamScores },
  { types: ['toy-race'], create: createToyRace },
  { types: ['patterns'], create: createPatternPath },
  { types: ['shelf-bridge'], create: createShelfBridge },
  { types: ['count-by'], create: createRocket },
  { types: ['place-value'], create: createCity },
  { types: ['group-stories'], create: createGroupStories },
  { types: ['quarters'], create: createQuarters },
  { types: ['halves'], create: createHalves },
  { types: ['group-checks'], create: createGroupChecks },
  { types: ['story-clues'], create: createStoryClues },
  { types: ['party-bags'], create: createPartyBags },
  { types: ['division-stories'], create: createDivisionStories },
  { types: ['fair-picnic'], create: createFairPicnic },
  { types: ['count-groups', 'muffin-rows'], create: createGroupCounting },
  { types: ['match-groups', 'build-double'], create: createEqualGroups },
  { types: ['sock-pairs','pair-patrol'], create: createSockPairs },
  { types: ['number-neighbour','bundle-moves'], create: createNumberMoves },
  { types: ['number-hops'], create: createRabbitHops },
  { types: ['first-words'], create: createFirstWords },
  { types: ['shell-card'], create: createShellCard },
  {
    types: ['sort-by'], create: createRuleSort,
  },
  { types: ['count'], create: createPicnic },
  { types: ['spread'], create: createSpread },
  {
    types: ['sort', 'match',
      'number-order', 'compare'],
    create: createCountingActivities,
  },
  { types: ['add-bond'], create: createMagic },
  { types: ['add-rocket'], create: createRocketSums },
  { types: ['add-parade', 'add-snack'], create: createFirstSums },
  { types: ['make-ten-first', 'add-treasure'], create: createMakeTen },
  { types: ['add-story'], create: createStoryShop },
  { types: ['subtract-mystery'], create: createMystery },
  { types: ['subtract-story'], create: createDetectives },
  { types: ['within-20'], create: createOperations },
  {
    types: ['share-double', 'share-picnic'],
    create: createSharingActivities,
  },
  { types: ['home-length'], create: createLength },
  { types: ['home-capacity'], create: createWeightCapacity },
  { types: ['day-adventure'], create: createDayAdventure },
  { types: ['home-money'], create: createMiniMarket },
  { types: ['home-shapes'], create: createShapeSafari },
  { types: ['home-robot'], create: createHomeMap },
  { types: ['home-time'], create: createEverydayMaths },
  { types: ['treasure'], create: createTreasure },
  { types: ['star-card'], create: createStarCard },
  { types: ['trace'], create: createTracing },
  { types: ['place-value-lab'], create: createPlaceValueLab },
  { types: ['number-line-lab'], create: createNumberLineLab },
  { types: ['number-sequences'], create: createNumberSequences },
  { types: ['sign-studio'], create: createSignStudio },
  { types: ['column-calculation'], create: createColumnCalculation },
  { types: ['math-practice'], create: createMathPractice },
  { types: ['group-workshop'], create: createGroupWorkshop },
  { types: ['fraction-workshop'], create: createFractionWorkshop },
  { types: ['cash-counter'], create: createCashCounter },
  { types: ['measurement-station'], create: createMeasurementStation },
  { types: ['time-studio'], create: createTimeStudio },
  { types: ['geometry-lab'], create: createGeometryLab },
  { types: ['robot-route'], create: createRobotRoute },
  { types: ['rotated-pattern'], create: createRotatedPattern },
  { types: ['data-workshop'], create: createDataWorkshop },
  { types: ['number-steps', 'parcel-depot'], create: createNumberSteps },
  { types: ['parcel-address'], create: createParcelAddress },
  { types: ['compare-deliveries'], create: createCompareDeliveries },
  { types: ['bundle-ten'], create: createBundleTen },
  { types: ['number-mail', 'hundred-bridge'], create: createNumberNotation },
  { types: ['compare-signs'], create: createCompareSigns },
  { types: ['pattern-parade'], create: createPatternParade },
  { types: ['subtract-compare'], create: createDifference },
  { types: ['subtract-trail'], create: createTrail },
  { types: ['subtract-pond'], create: createDuckPond },
  { types: ['subtract-rocket'], create: createBackwardRocket },
  { types: ['equation-translator'], create: createTranslator },
  { types: ['fact-keys'], create: createFactKeys },
  { types: ['teen-parts'], create: createTeenParts },
  { types: ['equation-workshop'], create: createEquationWorkshop },
  { types: ['snack-trays'], create: createSnackTrays },
  { types: ['market-totals'], create: createMarketTotals },
  { types: ['shop-check'], create: createShopCheck },
  { types: ['equal-arrays', 'share-party'], create: createEqualArrays },
  { types: ['measure-paths'], create: createPaths },
  { types: ['compare-pans'], create: createPans },
  { types: ['long-short'], create: createLongShort },
  { types: ['measure-room'], create: createMeasureRoom },
  { types: ['capacity'], create: createCapacity },
  { types: ['weighing'], create: createWeighing },
  { types: ['measure-lab'], create: createMeasureLab },
  { types: ['calendar-trail'], create: createCalendarTrail },
  { types: ['duration-lab'], create: createDurationLab },
  { types: ['clock-reading'], create: createClockReading },
  { types: ['clock-workshop'], create: createClockWorkshop },
  { types: ['kobo-shop'], create: createKoboShop },
  { types: ['coin-studio'], create: createCoinStudio },
  { types: ['shape-drawing'], create: createShapeDrawing },
  { types: ['shape-builder'], create: createShapeBuilder },
  { types: ['flat-studio'], create: createFlatStudio },
  { types: ['british-money'], create: createBritishMoney },
  { types: ['money-recognition'], create: createMoneyRecognition },
  { types: ['money-payment'], create: createMoneyPayment },
  { types: ['kobo-change'], create: createKoboChange },
  { types: ['kobo-market'], create: createKoboMarket },
  { types: ['kobo-shares'], create: createKoboShares },
  { types: ['toy-positions'], create: createToyPositions },
  { types: ['roll-slide'], create: createRollSlide },
  { types: ['solid-workshop'], create: createSolidWorkshop },
  { types: ['shape-studio'], create: createShapeStudio },
  { types: ['toy-delivery','first-turns'], create: createToyDelivery },
  { types: ['clock-robot'], create: createClockRobot },
  { types: ['treasure-map'], create: createTreasureMap },
  { types: ['robot-turns'], create: createRobotTurns },
  { types: ['survey-cards', 'height-survey', 'picture-records'], create: createSurveyCards },
  { types: ['maths-model'], create: createMathsModel },
  { types: ['market-mission'], create: createMarketMission },
  { types: ['party-mission'], create: createPartyMission },
  { types: ['number-mystery'], create: createNumberMystery },
  { types: ['picnic-measure'], create: createPicnicMeasure },
];

export const activityTypes = new Set(activityFamilies.flatMap(family => family.types));
const activityFactory = new Map(activityFamilies.flatMap(({ types, create }) => types.map(type => [type, create])));

export function createActivityRegistry(context) {
  const instances = new Map();
  return {
    get(type) {
      const create = activityFactory.get(type);
      if (!instances.has(create)) instances.set(create, create(context));
      return instances.get(create);
    },
  };
}
