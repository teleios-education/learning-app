insert into public.course_lessons (course_id, lesson_id)
values ('grade-1-maths', 'M09-L103'), ('grade-1-maths', 'M09-L104')
on conflict (course_id, lesson_id) do nothing;
