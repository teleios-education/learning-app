insert into public.course_lessons (course_id, lesson_id)
values ('grade-1-maths', 'M07-L100'), ('grade-1-maths', 'M07-L101')
on conflict (course_id, lesson_id) do nothing;
