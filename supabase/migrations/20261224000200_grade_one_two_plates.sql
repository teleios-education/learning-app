insert into public.course_lessons (course_id, lesson_id)
values ('grade-1-maths', 'M01-L083')
on conflict (course_id, lesson_id) do nothing;
