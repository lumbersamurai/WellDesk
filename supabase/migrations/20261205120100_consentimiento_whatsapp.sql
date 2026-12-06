create or replace function patients_set_whatsapp_consent(p_client uuid, p_opt_in boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not (is_admin() or i_attend_client(p_client)) then
    raise exception 'No autorizado';
  end if;
  insert into patients_consents (client_id, whatsapp_opt_in_at, updated_at)
  values (p_client, case when p_opt_in then now() end, now())
  on conflict (client_id) do update set
    whatsapp_opt_in_at = case when p_opt_in
      then coalesce(patients_consents.whatsapp_opt_in_at, now()) else null end,
    updated_at = now();
end;
$$;
revoke execute on function patients_set_whatsapp_consent(uuid, boolean) from public, anon;
grant  execute on function patients_set_whatsapp_consent(uuid, boolean) to authenticated;