import { accountsConfigured, createAccountApi } from './integrations/supabase-api.js';
import { mountLearningApp } from './mount.js';

mountLearningApp(accountsConfigured ? createAccountApi : null);
