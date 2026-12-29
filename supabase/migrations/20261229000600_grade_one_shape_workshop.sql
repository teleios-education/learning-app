insert into public.course_lessons (course_id, lesson_id)
values ('grade-1-maths', 'M13-L116'), ('grade-1-maths', 'M13-L091')
on conflict (course_id, lesson_id) do nothing;
