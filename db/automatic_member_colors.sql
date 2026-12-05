-- Allocate member colors per project, without changing existing memberships.
create function private.assign_member_color() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  -- Serialize color allocation within the same project.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.project_id::text, 0));
  select palette.color into new.color
  from unnest(array['lavanda','nebo','menta','limun','ruza','pesak']::text[]) with ordinality as palette(color, position)
  left join public.members m on m.project_id = new.project_id and m.color = palette.color
  group by palette.color, palette.position
  order by count(m.id), palette.position
  limit 1;
  return new;
end;
$$;
revoke all on function private.assign_member_color() from public, anon, authenticated;
create trigger assign_member_color before insert on public.members
for each row execute function private.assign_member_color();
