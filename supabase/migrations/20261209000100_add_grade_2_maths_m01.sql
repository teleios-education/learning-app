begin;

insert into public.courses (id, grade, subject, title)
values ('grade-2-maths', 2, 'Maths', 'Grade 2 Maths')
on conflict (id) do nothing;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-2-maths', 'G2-M01-L01'),
  ('grade-2-maths', 'G2-M01-L02'),
  ('grade-2-maths', 'G2-M01-L03'),
  ('grade-2-maths', 'G2-M01-L04'),
  ('grade-2-maths', 'G2-M01-L05')
on conflict (course_id, lesson_id) do nothing;

commit;
