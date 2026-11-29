create function private.create_auth_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id,full_name) values(new.id,coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'),''),nullif(split_part(new.email,'@',1),''),'Student')) on conflict(id) do nothing;
 return new;
end $$;
revoke all on function private.create_auth_profile() from public,anon,authenticated;
create trigger fairshare_create_profile after insert on auth.users for each row execute function private.create_auth_profile();
insert into public.profiles(id,full_name) select id,coalesce(nullif(trim(raw_user_meta_data->>'full_name'),''),nullif(split_part(email,'@',1),''),'Student') from auth.users on conflict(id) do nothing;
