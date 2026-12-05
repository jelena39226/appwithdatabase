alter table public.projects add column start_date date;
update public.projects set start_date=least(created_at::date,coalesce(deadline,created_at::date));
alter table public.projects alter column start_date set default current_date;
alter table public.projects alter column start_date set not null;
alter table public.projects add constraint project_date_order check(deadline is null or start_date<=deadline);
grant select(start_date),update(start_date) on public.projects to authenticated;
