grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function is_admin(), my_therapist_id() to authenticated;

-- Para tablas que crees más adelante
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;