-- The configured owner is the only account allowed to retain admin access.
delete from public.user_roles role_row
using auth.users account
where role_row.user_id = account.id
  and role_row.role = 'admin'::public.app_role
  and lower(account.email) <> 'sk.team.it@gmail.com';

insert into public.user_roles (user_id, role)
select id, 'admin'::public.app_role
from auth.users
where lower(email) = 'sk.team.it@gmail.com'
on conflict (user_id, role) do nothing;
