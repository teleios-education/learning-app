begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-1-maths', 'M03-L043'),
  ('grade-1-maths', 'M04-L044'),
  ('grade-1-maths', 'M04-L045'),
  ('grade-1-maths', 'M04-L046')
on conflict (course_id, lesson_id) do nothing;

commit;
