begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-1-maths', 'M07-L030'),
  ('grade-1-maths', 'M07-L031'),
  ('grade-1-maths', 'M07-L032'),
  ('grade-1-maths', 'M07-L033')
on conflict (course_id, lesson_id) do nothing;

commit;
