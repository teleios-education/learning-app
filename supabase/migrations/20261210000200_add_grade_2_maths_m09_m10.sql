begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-2-maths', 'G2-M09-L01'),
  ('grade-2-maths', 'G2-M09-L02'),
  ('grade-2-maths', 'G2-M09-L03'),
  ('grade-2-maths', 'G2-M09-L04'),
  ('grade-2-maths', 'G2-M10-L01'),
  ('grade-2-maths', 'G2-M10-L02'),
  ('grade-2-maths', 'G2-M10-L03'),
  ('grade-2-maths', 'G2-M10-L04')
on conflict (course_id, lesson_id) do nothing;

insert into public.course_quizzes (course_id, quiz_id)
values ('grade-2-maths', 'G2-Q05')
on conflict (course_id, quiz_id) do nothing;

commit;
