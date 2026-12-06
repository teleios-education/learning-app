begin;

insert into public.course_lessons (course_id, lesson_id)
values ('grade-1-maths', 'M01-L080')
on conflict (course_id, lesson_id) do nothing;

commit;
