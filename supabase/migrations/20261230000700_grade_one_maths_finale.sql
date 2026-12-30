insert into public.course_lessons (course_id, lesson_id)
values ('grade-1-maths', 'M16-L127'), ('grade-1-maths', 'M16-L128')
on conflict (course_id, lesson_id) do nothing;
