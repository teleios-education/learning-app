begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-1-maths', 'M13-L072'),
  ('grade-1-maths', 'M13-L073'),
  ('grade-1-maths', 'M14-L074'),
  ('grade-1-maths', 'M14-L075')
on conflict (course_id, lesson_id) do nothing;

commit;
