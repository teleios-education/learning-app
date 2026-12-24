insert into public.course_lessons (course_id, lesson_id)
values ('grade-1-maths', 'M02-L084'), ('grade-1-maths', 'M02-L085')
on conflict (course_id, lesson_id) do nothing;
