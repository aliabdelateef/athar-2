-- =====================================================
-- أثَر: إعداد صلاحيات المعلم + الاختبارات + رمز دعوة المعلم
-- شغّل الملف كله مرة واحدة في Supabase > SQL Editor
-- =====================================================

-- 0) السماح بدور المعلم (لو كان على العمود قيد قديم)
alter table public.profiles drop constraint if exists profiles_role_check;

-- 1) دالة: هل المستخدم الحالي معلم أو مشرف؟
create or replace function public.is_staff()
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('teacher', 'admin')
  );
$$;

-- 2) تعديل جدول الاختبارات + جداول جديدة
alter table public.quizzes add column if not exists subject_id uuid references public.subjects(id) on delete set null;
alter table public.quizzes add column if not exists created_by uuid default auth.uid();

create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  question text not null,
  options jsonb not null,
  correct_index int not null,
  position int not null default 0,
  created_at timestamptz default now()
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  student_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  score int not null,
  total int not null,
  created_at timestamptz default now()
);

create table if not exists public.teacher_invites (
  code text primary key,
  used boolean not null default false
);

alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.teacher_invites enable row level security;  -- بدون سياسات: لا أحد يقرأها مباشرة

-- 3) سياسات (تُضاف فوق أي سياسات موجودة)
drop policy if exists athar_profiles_self on public.profiles;
create policy athar_profiles_self on public.profiles for select to authenticated using (id = auth.uid());
drop policy if exists athar_profiles_staff on public.profiles;
create policy athar_profiles_staff on public.profiles for select to authenticated using (public.is_staff());

drop policy if exists athar_subjects_read on public.subjects;
create policy athar_subjects_read on public.subjects for select to authenticated using (true);
drop policy if exists athar_subjects_staff on public.subjects;
create policy athar_subjects_staff on public.subjects for all to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists athar_grades_self on public.grades;
create policy athar_grades_self on public.grades for select to authenticated using (student_id = auth.uid());
drop policy if exists athar_grades_staff on public.grades;
create policy athar_grades_staff on public.grades for all to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists athar_tasks_self on public.tasks;
create policy athar_tasks_self on public.tasks for all to authenticated using (student_id = auth.uid()) with check (student_id = auth.uid());
drop policy if exists athar_tasks_staff on public.tasks;
create policy athar_tasks_staff on public.tasks for all to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists athar_quizzes_read on public.quizzes;
create policy athar_quizzes_read on public.quizzes for select to authenticated using (is_published or public.is_staff());
drop policy if exists athar_quizzes_staff on public.quizzes;
create policy athar_quizzes_staff on public.quizzes for all to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists athar_qq_read on public.quiz_questions;
create policy athar_qq_read on public.quiz_questions for select to authenticated using (
  public.is_staff() or exists (select 1 from public.quizzes q where q.id = quiz_id and q.is_published)
);
drop policy if exists athar_qq_staff on public.quiz_questions;
create policy athar_qq_staff on public.quiz_questions for all to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists athar_att_read on public.quiz_attempts;
create policy athar_att_read on public.quiz_attempts for select to authenticated using (student_id = auth.uid() or public.is_staff());
drop policy if exists athar_att_insert on public.quiz_attempts;
create policy athar_att_insert on public.quiz_attempts for insert to authenticated with check (student_id = auth.uid());

-- 4) رمز دعوة المعلم
create or replace function public.check_invite(invite text)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.teacher_invites where code = invite and used = false);
$$;
grant execute on function public.check_invite(text) to anon, authenticated;

create or replace function public.claim_teacher(invite text)
returns boolean language plpgsql security definer set search_path = public as $$
declare uname text;
begin
  if auth.uid() is null then return false; end if;
  update public.teacher_invites set used = true where code = invite and used = false;
  if not found then return false; end if;
  select coalesce(raw_user_meta_data->>'full_name', 'معلم') into uname from auth.users where id = auth.uid();
  insert into public.profiles (id, full_name, role) values (auth.uid(), uname, 'teacher')
  on conflict (id) do update set role = 'teacher';
  return true;
end; $$;
grant execute on function public.claim_teacher(text) to authenticated;

-- 5) أنشئ رمز الدعوة الخاص بك (غيّر النص قبل التشغيل!)
insert into public.teacher_invites (code) values ('ATHAR-T-2027') on conflict do nothing;