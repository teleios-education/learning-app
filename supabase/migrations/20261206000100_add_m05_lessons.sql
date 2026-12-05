begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-1-maths', 'M05-L018'),
  ('grade-1-maths', 'M05-L019'),
  ('grade-1-maths', 'M05-L020'),
  ('grade-1-maths', 'M05-L021'),
  ('grade-1-maths', 'M05-L022'),
  ('grade-1-maths', 'M05-L023')
on conflict (course_id, lesson_id) do nothing;

commit;
