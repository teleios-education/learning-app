import { gradeOneMaths } from './curriculum/grade-1-maths/index.js';
import { localAccountApi } from './integrations/local-account-api.js';
import { mountLearningApp } from './mount.js';

mountLearningApp(gradeOneMaths, () => localAccountApi);
