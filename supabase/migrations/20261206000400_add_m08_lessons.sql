begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-1-maths', 'M08-L034'),
  ('grade-1-maths', 'M08-L035'),
  ('grade-1-maths', 'M08-L036'),
  ('grade-1-maths', 'M08-L037'),
  ('grade-1-maths', 'M08-L038'),
  ('grade-1-maths', 'M08-L039')
on conflict (course_id, lesson_id) do nothing;

commit;
