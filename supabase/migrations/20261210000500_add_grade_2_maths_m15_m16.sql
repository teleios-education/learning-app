begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-2-maths', 'G2-M15-L01'),
  ('grade-2-maths', 'G2-M15-L02'),
  ('grade-2-maths', 'G2-M15-L03'),
  ('grade-2-maths', 'G2-M15-L04'),
  ('grade-2-maths', 'G2-M16-L01'),
  ('grade-2-maths', 'G2-M16-L02'),
  ('grade-2-maths', 'G2-M16-L03'),
  ('grade-2-maths', 'G2-M16-L04'),
  ('grade-2-maths', 'G2-M16-L05'),
  ('grade-2-maths', 'G2-M16-L06')
on conflict (course_id, lesson_id) do nothing;

insert into public.course_quizzes (course_id, quiz_id)
values ('grade-2-maths', 'G2-Q08')
on conflict (course_id, quiz_id) do nothing;

commit;
