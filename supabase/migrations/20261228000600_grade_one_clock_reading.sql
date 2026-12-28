insert into public.course_lessons (course_id, lesson_id)
values ('grade-1-maths', 'M10-L108'), ('grade-1-maths', 'M10-L109')
on conflict (course_id, lesson_id) do nothing;
