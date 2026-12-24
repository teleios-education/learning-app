insert into public.course_lessons (course_id, lesson_id)
values ('grade-1-maths', 'M04-L088')
on conflict (course_id, lesson_id) do nothing;
