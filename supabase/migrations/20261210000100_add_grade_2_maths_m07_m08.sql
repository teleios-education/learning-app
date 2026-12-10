begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-2-maths', 'G2-M07-L01'),
  ('grade-2-maths', 'G2-M07-L02'),
  ('grade-2-maths', 'G2-M07-L03'),
  ('grade-2-maths', 'G2-M07-L04'),
  ('grade-2-maths', 'G2-M07-L05'),
  ('grade-2-maths', 'G2-M08-L01'),
  ('grade-2-maths', 'G2-M08-L02'),
  ('grade-2-maths', 'G2-M08-L03'),
  ('grade-2-maths', 'G2-M08-L04')
on conflict (course_id, lesson_id) do nothing;

insert into public.course_quizzes (course_id, quiz_id)
values ('grade-2-maths', 'G2-Q04')
on conflict (course_id, quiz_id) do nothing;

commit;
