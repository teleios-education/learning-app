begin;

insert into public.course_lessons (course_id, lesson_id)
values
  ('grade-1-maths', 'M11-L065'),
  ('grade-1-maths', 'M11-L066'),
  ('grade-1-maths', 'M11-L067'),
  ('grade-1-maths', 'M11-L068'),
  ('grade-1-maths', 'M12-L069'),
  ('grade-1-maths', 'M12-L070'),
  ('grade-1-maths', 'M12-L071')
on conflict (course_id, lesson_id) do nothing;

commit;
