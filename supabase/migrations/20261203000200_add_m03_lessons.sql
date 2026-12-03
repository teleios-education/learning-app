begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-1-maths', 'M03-L008'),
  ('grade-1-maths', 'M03-L009'),
  ('grade-1-maths', 'M03-L010'),
  ('grade-1-maths', 'M03-L011')
on conflict (course_id, lesson_id) do nothing;

commit;
