import { createLocalAccountApi } from './integrations/local-account-api.js';
import { mountLearningApp } from './mount.js';

mountLearningApp((_onRecovery, courseId) => createLocalAccountApi(courseId));
