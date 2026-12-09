begin;

create table public.course_quizzes (
  course_id text not null references public.courses (id) on delete restrict,
  quiz_id text not null,
  primary key (course_id, quiz_id)
);

insert into public.course_quizzes (course_id, quiz_id) values
  ('grade-2-maths', 'G2-Q01'),
  ('grade-2-maths', 'G2-Q02');

create table public.course_quiz_best (
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id text not null,
  quiz_id text not null,
  score smallint not null check (score between 0 and 10),
  primary key (user_id, course_id, quiz_id),
  foreign key (course_id, quiz_id) references public.course_quizzes (course_id, quiz_id) on delete restrict
);

alter table public.course_quizzes enable row level security;
alter table public.course_quiz_best enable row level security;
revoke all on public.course_quizzes, public.course_quiz_best from public, anon, authenticated;
grant select on public.course_quiz_best to authenticated;

create policy "Read own course quiz scores"
  on public.course_quiz_best for select to authenticated
  using ((select auth.uid()) = user_id);

create function public.record_course_quiz_bests(p_course text, p_scores jsonb)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.course_quiz_best as best (user_id, course_id, quiz_id, score)
  select auth.uid(), quizzes.course_id, quizzes.quiz_id, submitted.value::smallint
  from pg_catalog.jsonb_each_text(p_scores) as submitted
  join public.course_quizzes as quizzes on quizzes.course_id = p_course and quizzes.quiz_id = submitted.key
  where auth.uid() is not null
  on conflict (user_id, course_id, quiz_id) do update
    set score = greatest(best.score, excluded.score);
$$;

revoke all on function public.record_course_quiz_bests(text, jsonb) from public, anon, authenticated;
grant execute on function public.record_course_quiz_bests(text, jsonb) to authenticated;

commit;
