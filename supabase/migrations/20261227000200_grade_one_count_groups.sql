insert into public.course_lessons (course_id, lesson_id)
values ('grade-1-maths', 'M07-L097')
on conflict (course_id, lesson_id) do nothing;
