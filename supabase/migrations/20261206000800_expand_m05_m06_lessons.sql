begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-1-maths', 'M05-L047'),
  ('grade-1-maths', 'M05-L048'),
  ('grade-1-maths', 'M05-L049'),
  ('grade-1-maths', 'M06-L050'),
  ('grade-1-maths', 'M06-L051'),
  ('grade-1-maths', 'M06-L052'),
  ('grade-1-maths', 'M06-L053')
on conflict (course_id, lesson_id) do nothing;

commit;
