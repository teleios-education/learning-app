begin;

create table public.courses (
  id text primary key,
  grade integer not null check (grade >= 1),
  subject text not null,
  title text not null
);

create table public.course_lessons (
  course_id text not null references public.courses (id) on delete restrict,
  lesson_id text not null,
  primary key (course_id, lesson_id)
);

create table public.lesson_completions (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  course_id text not null,
  lesson_id text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, course_id, lesson_id),
  foreign key (course_id, lesson_id) references public.course_lessons (course_id, lesson_id) on delete restrict
);

alter table public.courses enable row level security;
alter table public.course_lessons enable row level security;
alter table public.lesson_completions enable row level security;

revoke all on public.courses, public.course_lessons, public.lesson_completions from anon, authenticated;
grant select on public.lesson_completions to authenticated;
grant insert (course_id, lesson_id) on public.lesson_completions to authenticated;

create policy "Read own lesson completions"
  on public.lesson_completions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Save own lesson completions"
  on public.lesson_completions for insert to authenticated
  with check ((select auth.uid()) = user_id);

insert into public.courses (id, grade, subject, title)
values ('grade-1-maths', 1, 'Maths', 'Number Explorers');

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-1-maths', 'M01-L001'),
  ('grade-1-maths', 'M01-L002'),
  ('grade-1-maths', 'M01-L003'),
  ('grade-1-maths', 'M02-L004'),
  ('grade-1-maths', 'M02-L005'),
  ('grade-1-maths', 'M02-L006'),
  ('grade-1-maths', 'M02-L007');

commit;
