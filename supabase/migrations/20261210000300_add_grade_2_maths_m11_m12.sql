begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-2-maths', 'G2-M11-L01'),
  ('grade-2-maths', 'G2-M11-L02'),
  ('grade-2-maths', 'G2-M11-L03'),
  ('grade-2-maths', 'G2-M11-L04'),
  ('grade-2-maths', 'G2-M11-L05'),
  ('grade-2-maths', 'G2-M12-L01'),
  ('grade-2-maths', 'G2-M12-L02'),
  ('grade-2-maths', 'G2-M12-L03'),
  ('grade-2-maths', 'G2-M12-L04'),
  ('grade-2-maths', 'G2-M12-L05')
on conflict (course_id, lesson_id) do nothing;

insert into public.course_quizzes (course_id, quiz_id)
values ('grade-2-maths', 'G2-Q06')
on conflict (course_id, quiz_id) do nothing;

commit;
