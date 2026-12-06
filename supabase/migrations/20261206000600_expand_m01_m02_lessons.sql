begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-1-maths', 'M01-L040'),
  ('grade-1-maths', 'M02-L041'),
  ('grade-1-maths', 'M02-L042')
on conflict (course_id, lesson_id) do nothing;

commit;
