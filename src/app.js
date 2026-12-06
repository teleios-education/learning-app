import { gradeOneMaths } from './curriculum/grade-1-maths/index.js';
import { accountsConfigured, createAccountApi } from './integrations/supabase-api.js';
import { mountLearningApp } from './mount.js';

mountLearningApp(gradeOneMaths, accountsConfigured
  ? onRecovery => createAccountApi(onRecovery, gradeOneMaths.id)
  : null);
