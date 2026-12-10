begin;

insert into public.course_quizzes (course_id, quiz_id)
values
  ('grade-1-maths', 'G1-Q01'),
  ('grade-1-maths', 'G1-Q02'),
  ('grade-1-maths', 'G1-Q03'),
  ('grade-1-maths', 'G1-Q04'),
  ('grade-1-maths', 'G1-Q05'),
  ('grade-1-maths', 'G1-Q06'),
  ('grade-1-maths', 'G1-Q07'),
  ('grade-1-maths', 'G1-Q08')
on conflict (course_id, quiz_id) do nothing;

commit;
