begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-2-maths', 'G2-M05-L01'),
  ('grade-2-maths', 'G2-M05-L02'),
  ('grade-2-maths', 'G2-M05-L03'),
  ('grade-2-maths', 'G2-M05-L04'),
  ('grade-2-maths', 'G2-M05-L05'),
  ('grade-2-maths', 'G2-M06-L01'),
  ('grade-2-maths', 'G2-M06-L02'),
  ('grade-2-maths', 'G2-M06-L03'),
  ('grade-2-maths', 'G2-M06-L04'),
  ('grade-2-maths', 'G2-M06-L05')
on conflict (course_id, lesson_id) do nothing;

insert into public.course_quizzes (course_id, quiz_id)
values ('grade-2-maths', 'G2-Q03')
on conflict (course_id, quiz_id) do nothing;

commit;
