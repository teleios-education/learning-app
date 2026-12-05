begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-1-maths', 'M04-L012'),
  ('grade-1-maths', 'M04-L013'),
  ('grade-1-maths', 'M04-L014'),
  ('grade-1-maths', 'M04-L015'),
  ('grade-1-maths', 'M04-L016'),
  ('grade-1-maths', 'M04-L017')
on conflict (course_id, lesson_id) do nothing;

commit;
