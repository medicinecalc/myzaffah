-- myzaffah: make yourself the owner of the admin area.
-- Replace the email and name below with yours, then run it once in SQL Editor.
insert into public.admins (email, name, role)
values (lower('you@example.com'), 'Your name', 'owner')
on conflict (email) do update set role = 'owner', name = excluded.name;
