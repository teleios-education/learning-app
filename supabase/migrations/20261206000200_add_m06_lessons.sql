begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-1-maths', 'M06-L024'),
  ('grade-1-maths', 'M06-L025'),
  ('grade-1-maths', 'M06-L026'),
  ('grade-1-maths', 'M06-L027'),
  ('grade-1-maths', 'M06-L028'),
  ('grade-1-maths', 'M06-L029')
on conflict (course_id, lesson_id) do nothing;

commit;
