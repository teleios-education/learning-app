begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-1-maths', 'M15-L076'),
  ('grade-1-maths', 'M15-L077'),
  ('grade-1-maths', 'M16-L078'),
  ('grade-1-maths', 'M16-L079')
on conflict (course_id, lesson_id) do nothing;

commit;
