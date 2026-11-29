-- Applied to FAIRSHARE database as migration advance_sprint.
create function public.advance_sprint(p_project uuid,p_current uuid,p_ends_on date) returns uuid language plpgsql security invoker set search_path='' as $$
declare n integer; next_id uuid:=gen_random_uuid(); deadline date;
begin
 if auth.uid() is null or not private.is_project_owner(p_project) then raise exception 'Only project owner may advance sprint'; end if;
 select projects.deadline into deadline from public.projects where id=p_project;
 if p_ends_on is null or p_ends_on<current_date or (deadline is not null and p_ends_on>deadline) then raise exception 'Invalid sprint deadline'; end if;
 select number into n from public.sprints where id=p_current and project_id=p_project and status='u-toku' for update;
 if not found then raise exception 'Active sprint changed'; end if;
 if exists(select 1 from public.sprints where project_id=p_project and status='planiran') then raise exception 'Planned sprint already exists'; end if;
 update public.sprints set status='zavrsen' where id=p_current and project_id=p_project;
 insert into public.sprints(id,project_id,number,status,ends_on) values(next_id,p_project,(select coalesce(max(number),0)+1 from public.sprints where project_id=p_project),'u-toku',p_ends_on);
 update public.tasks set sprint_id=next_id where project_id=p_project and sprint_id=p_current and status<>'done';
 update public.stories set sprint_id=null where project_id=p_project and sprint_id=p_current;
 return next_id;
end $$;
revoke all on function public.advance_sprint(uuid,uuid,date) from public,anon;
grant execute on function public.advance_sprint(uuid,uuid,date) to authenticated;
