alter table public.stories add constraint stories_project_id_id_key unique(project_id,id);
alter table public.tasks add column story_id uuid;
alter table public.tasks add constraint tasks_story_project_fk foreign key(project_id,story_id) references public.stories(project_id,id) on delete set null (story_id);
alter table public.tasks add constraint tasks_one_per_story unique(story_id);
grant insert(story_id) on public.tasks to authenticated;

create function private.sync_story_task() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare linked public.tasks%rowtype; old_state text; sprint_end date; member_id uuid;
begin
 if new.sprint_id is not distinct from old.sprint_id then return new; end if;
 select * into linked from public.tasks where project_id=new.project_id and story_id=new.id for update;
 if old.sprint_id is not null then
   select status into old_state from public.sprints where id=old.sprint_id and project_id=new.project_id;
 end if;
 if old_state='zavrsen' and new.sprint_id is null and linked.id is not null then
   new.sprint_id:=linked.sprint_id;
   return new;
 end if;
 if new.sprint_id is null then
   if linked.id is not null then
     if linked.status<>'todo' then raise exception 'Započeti ili završeni zadatak ne može se vratiti u backlog.'; end if;
     delete from public.tasks where id=linked.id and project_id=new.project_id;
   end if;
   return new;
 end if;
 select ends_on into sprint_end from public.sprints where id=new.sprint_id and project_id=new.project_id and status='u-toku';
 if not found then raise exception 'Odaberi aktivni sprint.'; end if;
 if linked.id is not null then raise exception 'Storija već ima zadatak na tabli.'; end if;
 select id into member_id from public.members where project_id=new.project_id and user_id=auth.uid();
 if member_id is null then raise exception 'Samo član projekta može dodati stavku u sprint.'; end if;
 insert into public.tasks(project_id,story_id,title,assignee_id,points,due,status,sprint_id)
 values(new.project_id,new.id,new.text,member_id,new.points,sprint_end,'todo',new.sprint_id);
 return new;
end;
$$;
revoke all on function private.sync_story_task() from public,anon,authenticated;
create trigger sync_story_task before update of sprint_id on public.stories for each row execute function private.sync_story_task();

insert into public.tasks(project_id,story_id,title,assignee_id,points,due,status,sprint_id)
select s.project_id,s.id,s.text,m.id,s.points,sp.ends_on,'todo',s.sprint_id
from public.stories s join public.sprints sp on sp.id=s.sprint_id and sp.project_id=s.project_id and sp.status='u-toku'
join public.members m on m.project_id=s.project_id and m.role='owner'
where not exists(select 1 from public.tasks t where t.story_id=s.id)
on conflict(story_id) do nothing;
