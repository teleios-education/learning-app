begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-1-maths', 'M07-L054'),
  ('grade-1-maths', 'M07-L055'),
  ('grade-1-maths', 'M07-L056'),
  ('grade-1-maths', 'M07-L057')
on conflict (course_id, lesson_id) do nothing;

commit;
