import { createClient } from '@supabase/supabase-js';
import { readBrowserValue, removeBrowserValue, writeBrowserValue } from './browser-storage.js';

const projectUrl = process.env.SUPABASE_URL;
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
export const accountsConfigured = Boolean(projectUrl && publishableKey);

const signupCourseKey = email => `teleios:pending-signup-course:${email.trim().toLowerCase()}`;

function checked({ data, error }) {
  if (error) {
    const failure = new Error(error.message);
    failure.status = error.status || 400;
    failure.code = error.code;
    throw failure;
  }
  return data;
}

export function createAccountApi(onRecovery, courseId, quizIds = []) {
  let client;

  function confirmationOptions(returnCourse) {
    const url = new URL('/', location.origin);
    url.searchParams.set('course', returnCourse);
    return { emailRedirectTo: url.href };
  }

  function getClient() {
    if (!accountsConfigured) throw new Error('Accounts are not connected in this preview.');
    if (!client) {
      client = createClient(projectUrl, publishableKey, { auth: { flowType: 'pkce' } });
      client.auth.onAuthStateChange(event => {
        if (event === 'PASSWORD_RECOVERY') setTimeout(onRecovery, 0);
      });
    }
    return client;
  }

  async function signedInUser(current) {
    const { session } = checked(await current.auth.getSession());
    if (!session) return null;
    return checked(await current.auth.getUser()).user;
  }

  async function read(current, user) {
    if (!user) return { account: null, completed: [] };
    if (user.email) removeBrowserValue(signupCourseKey(user.email));
    const [lessons, scores] = await Promise.all([
      current.from('lesson_completions').select('lesson_id').eq('course_id', courseId).eq('user_id', user.id).order('lesson_id'),
      quizIds.length ? current.from('course_quiz_best').select('quiz_id,score').eq('course_id', courseId).eq('user_id', user.id) : null,
    ]);
    return {
      account: { id: user.id, username: user.email },
      completed: checked(lessons).map(row => row.lesson_id),
      quizScores: scores ? Object.fromEntries(checked(scores).map(row => [row.quiz_id, row.score])) : {},
    };
  }

  async function save(current, lessonIds = [], quizScores = {}) {
    if (lessonIds.length) {
      checked(await current.from('lesson_completions').upsert(
        [...new Set(lessonIds)].map(lesson_id => ({ course_id: courseId, lesson_id })),
        { onConflict: 'user_id,course_id,lesson_id', ignoreDuplicates: true },
      ));
    }
    if (quizIds.length && Object.keys(quizScores).length) {
      checked(await current.rpc('record_course_quiz_bests', { p_course: courseId, p_scores: quizScores }));
    }
  }

  return async function api(endpoint, data) {
    const current = getClient();
    if (endpoint === 'signup') {
      const key = signupCourseKey(data.email);
      const returnCourse = readBrowserValue(key) || courseId;
      const { session, user } = checked(await current.auth.signUp({
        email: data.email,
        password: data.password,
        options: confirmationOptions(returnCourse),
      }));
      if (!session) {
        writeBrowserValue(key, returnCourse);
        return { confirmationRequired: true };
      }
      await save(current, data.completed, data.quizScores);
      return read(current, user);
    }
    if (endpoint === 'signin') {
      const { user } = checked(await current.auth.signInWithPassword({ email: data.email, password: data.password }));
      await save(current, data.completed, data.quizScores);
      return read(current, user);
    }
    if (endpoint === 'resend-confirmation') {
      // Keep the original course if the same browser requests a resend from another course.
      const returnCourse = readBrowserValue(signupCourseKey(data.email)) || courseId;
      checked(await current.auth.resend({
        type: 'signup',
        email: data.email,
        options: confirmationOptions(returnCourse),
      }));
      return {};
    }
    if (endpoint === 'recover') {
      checked(await current.auth.resetPasswordForEmail(data.email, {
        redirectTo: new URL('/?account=recover', location.origin).href,
      }));
      return {};
    }
    if (endpoint === 'new-password') {
      const { user } = checked(await current.auth.updateUser({ password: data.password }));
      return read(current, user);
    }
    const user = await signedInUser(current);
    if (endpoint === 'session') return read(current, user);
    if (!user || data.accountId !== user.id) {
      const error = new Error('Please sign in again to sync your progress.');
      error.status = 401;
      throw error;
    }
    await save(current, data.completed, data.quizScores);
    if (endpoint !== 'signout') return read(current, user);
    checked(await current.auth.signOut({ scope: 'local' }));
    return { account: null, completed: [] };
  };
}
