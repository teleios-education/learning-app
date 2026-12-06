begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-1-maths', 'M09-L058'),
  ('grade-1-maths', 'M09-L059'),
  ('grade-1-maths', 'M09-L060'),
  ('grade-1-maths', 'M10-L061'),
  ('grade-1-maths', 'M10-L062'),
  ('grade-1-maths', 'M10-L063'),
  ('grade-1-maths', 'M10-L064')
on conflict (course_id, lesson_id) do nothing;

commit;
