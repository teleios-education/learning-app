begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-2-maths', 'G2-M13-L01'),
  ('grade-2-maths', 'G2-M13-L02'),
  ('grade-2-maths', 'G2-M13-L03'),
  ('grade-2-maths', 'G2-M13-L04'),
  ('grade-2-maths', 'G2-M13-L05'),
  ('grade-2-maths', 'G2-M13-L06'),
  ('grade-2-maths', 'G2-M14-L01'),
  ('grade-2-maths', 'G2-M14-L02'),
  ('grade-2-maths', 'G2-M14-L03'),
  ('grade-2-maths', 'G2-M14-L04'),
  ('grade-2-maths', 'G2-M14-L05'),
  ('grade-2-maths', 'G2-M14-L06'),
  ('grade-2-maths', 'G2-M14-L07')
on conflict (course_id, lesson_id) do nothing;

insert into public.course_quizzes (course_id, quiz_id)
values ('grade-2-maths', 'G2-Q07')
on conflict (course_id, quiz_id) do nothing;

commit;
