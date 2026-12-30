insert into public.course_lessons (course_id, lesson_id)
values ('grade-1-maths', 'M14-L119'), ('grade-1-maths', 'M14-L120')
on conflict (course_id, lesson_id) do nothing;
