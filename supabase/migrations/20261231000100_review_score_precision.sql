begin;
-- Preserve the ten-point scale, including half marks for a 20-question review.
alter table public.course_quiz_best alter column score type numeric(6,4);

create or replace function public.record_course_quiz_bests(p_course text, p_scores jsonb)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.course_quiz_best as best (user_id, course_id, quiz_id, score)
  select auth.uid(), quizzes.course_id, quizzes.quiz_id, submitted.value::numeric
  from pg_catalog.jsonb_each_text(p_scores) as submitted
  join public.course_quizzes as quizzes on quizzes.course_id = p_course and quizzes.quiz_id = submitted.key
  where auth.uid() is not null
  on conflict (user_id, course_id, quiz_id) do update
    set score = greatest(best.score, excluded.score);
$$;

revoke all on function public.record_course_quiz_bests(text, jsonb) from public, anon, authenticated;
grant execute on function public.record_course_quiz_bests(text, jsonb) to authenticated;

commit;
