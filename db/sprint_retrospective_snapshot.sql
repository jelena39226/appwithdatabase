-- Applied migration: sprint_retrospective_snapshot
create table public.sprint_retrospectives (
 project_id uuid not null references public.projects(id) on delete cascade,
 sprint_id uuid primary key,
 task_snapshot jsonb not null default '[]'::jsonb,
 captured_at timestamptz not null default now(),
 notes text not null default '',
 foreign key(project_id,sprint_id) references public.sprints(project_id,id) on delete cascade
);
alter table public.sprint_retrospectives enable row level security;
revoke all on public.sprint_retrospectives from public,anon,authenticated;
grant select on public.sprint_retrospectives to authenticated;
grant update(notes) on public.sprint_retrospectives to authenticated;
create policy retro_read on public.sprint_retrospectives for select to authenticated using(private.is_project_member(project_id));
create policy retro_update on public.sprint_retrospectives for update to authenticated using(private.is_project_member(project_id)) with check(private.is_project_member(project_id));
create function private.capture_sprint_retrospective() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if old.status='u-toku' and new.status='zavrsen' then
 insert into public.sprint_retrospectives(project_id,sprint_id,task_snapshot)
 select old.project_id,old.id,coalesce(jsonb_agg(jsonb_build_object('id',t.id,'title',t.title,'points',t.points,'status',t.status,'assigneeId',t.assignee_id,'due',t.due,'sprintId',t.sprint_id) order by t.id),'[]'::jsonb)
 from public.tasks t where t.project_id=old.project_id and t.sprint_id=old.id
 on conflict(sprint_id) do nothing;
 end if;
 return new;
end $$;
revoke all on function private.capture_sprint_retrospective() from public,anon,authenticated;
create trigger sprint_retro_capture before update of status on public.sprints for each row execute function private.capture_sprint_retrospective();
