begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-2-maths', 'G2-M02-L01'),
  ('grade-2-maths', 'G2-M02-L02'),
  ('grade-2-maths', 'G2-M02-L03'),
  ('grade-2-maths', 'G2-M02-L04'),
  ('grade-2-maths', 'G2-M02-L05'),
  ('grade-2-maths', 'G2-M02-L06'),
  ('grade-2-maths', 'G2-M03-L01'),
  ('grade-2-maths', 'G2-M03-L02'),
  ('grade-2-maths', 'G2-M03-L03'),
  ('grade-2-maths', 'G2-M03-L04'),
  ('grade-2-maths', 'G2-M03-L05'),
  ('grade-2-maths', 'G2-M03-L06'),
  ('grade-2-maths', 'G2-M04-L01'),
  ('grade-2-maths', 'G2-M04-L02'),
  ('grade-2-maths', 'G2-M04-L03'),
  ('grade-2-maths', 'G2-M04-L04'),
  ('grade-2-maths', 'G2-M04-L05'),
  ('grade-2-maths', 'G2-M04-L06'),
  ('grade-2-maths', 'G2-M04-L07')
on conflict (course_id, lesson_id) do nothing;

commit;
