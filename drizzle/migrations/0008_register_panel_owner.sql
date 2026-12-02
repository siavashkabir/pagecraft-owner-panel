-- Keep this owner grant explicit; normal registrations remain standard users.
create or replace function public.handle_new_user_role()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  insert into public.user_roles (user_id, role)
  values (
    new.id,
    case
      when lower(new.email) = 'sk.team.it@gmail.com' then 'admin'::public.app_role
      else 'user'::public.app_role
    end
  )
  on conflict (user_id, role) do nothing;
  return new;
end $$;

insert into public.user_roles (user_id, role)
select id, 'admin'::public.app_role
from auth.users
where lower(email) = 'sk.team.it@gmail.com'
on conflict (user_id, role) do nothing;
