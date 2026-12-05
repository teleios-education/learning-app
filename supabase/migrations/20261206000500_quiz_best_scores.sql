begin;

create table public.quiz_best_scores (
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id text not null references public.courses (id) on delete restrict,
  quiz_id text not null check (quiz_id in ('M01-M02', 'M03-M04', 'M05-M06', 'M07-M08')),
  score smallint not null check (score between 0 and 10),
  primary key (user_id, course_id, quiz_id)
);

alter table public.quiz_best_scores enable row level security;
revoke all on public.quiz_best_scores from public, anon, authenticated;
grant select on public.quiz_best_scores to authenticated;
create policy "Read own quiz best scores"
  on public.quiz_best_scores for select to authenticated
  using ((select auth.uid()) = user_id);

create function public.save_grade_1_maths_quiz_scores(p_scores jsonb)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.quiz_best_scores as best (user_id, course_id, quiz_id, score)
  select auth.uid(), 'grade-1-maths', submitted.key, submitted.value::smallint
  from pg_catalog.jsonb_each_text(p_scores) as submitted
  where auth.uid() is not null
  on conflict (user_id, course_id, quiz_id) do update
    set score = excluded.score
    where excluded.score > best.score;
$$;

revoke all on function public.save_grade_1_maths_quiz_scores(jsonb) from public, anon, authenticated;
grant execute on function public.save_grade_1_maths_quiz_scores(jsonb) to authenticated;

commit;
