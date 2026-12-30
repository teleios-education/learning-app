insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-1-maths', 'M15-L123'),
  ('grade-1-maths', 'M15-L092'),
  ('grade-1-maths', 'M15-L124'),
  ('grade-1-maths', 'M15-L093')
on conflict (course_id, lesson_id) do nothing;
