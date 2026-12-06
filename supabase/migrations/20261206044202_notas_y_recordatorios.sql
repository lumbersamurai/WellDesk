-- ===== EXPEDIENTE: endurecer =====
create or replace function i_attend_client(p_client uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from core_client_therapists
                 where client_id = p_client and therapist_id = my_therapist_id());
$$;
revoke execute on function i_attend_client(uuid) from public, anon;
grant  execute on function i_attend_client(uuid) to authenticated;

drop policy if exists own_notes on patients_clinical_notes;

create policy notes_select_own on patients_clinical_notes
  for select using (therapist_id = my_therapist_id());

create policy notes_insert_own on patients_clinical_notes
  for insert with check (
    therapist_id = my_therapist_id()
    and i_attend_client(client_id)
    and (appointment_id is null or exists (
      select 1 from agenda_appointments a
      where a.id = patients_clinical_notes.appointment_id
        and a.therapist_id = my_therapist_id()
        and a.client_id = patients_clinical_notes.client_id))
  );

create policy notes_update_own on patients_clinical_notes
  for update using (therapist_id = my_therapist_id())
  with check (therapist_id = my_therapist_id() and i_attend_client(client_id));
-- Sin política de DELETE: las notas no se borran.

-- ===== RECORDATORIOS =====
alter table connect_reminders drop constraint connect_reminders_status_check;
alter table connect_reminders add constraint connect_reminders_status_check
  check (status in ('scheduled', 'processing', 'sent', 'failed', 'cancelled'));
alter table connect_reminders add column claimed_at timestamptz;

create unique index connect_reminders_one_pending
  on connect_reminders (appointment_id, template_name) where status = 'scheduled';

create or replace function connect_sync_reminders() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_just_confirmed boolean;
begin
  if new.status = 'confirmed' then
    if tg_op = 'INSERT' then
      v_just_confirmed := true;
    else
      v_just_confirmed := old.status is distinct from 'confirmed';
    end if;

    -- Aviso inmediato al confirmar
    if v_just_confirmed then
      insert into connect_reminders (appointment_id, template_name, scheduled_for)
      values (new.id, 'cita_confirmada', now())
      on conflict (appointment_id, template_name) where status = 'scheduled' do nothing;
    end if;

    -- Recordatorio 24 h antes (se recalcula si cambió la hora)
    update connect_reminders set status = 'cancelled'
     where appointment_id = new.id
       and template_name = 'recordatorio_cita_24h' and status = 'scheduled';
    if new.starts_at - interval '24 hours' > now() then
      insert into connect_reminders (appointment_id, template_name, scheduled_for)
      values (new.id, 'recordatorio_cita_24h', new.starts_at - interval '24 hours')
      on conflict (appointment_id, template_name) where status = 'scheduled' do nothing;
    end if;
  else
    -- Cancelada, pendiente, completada...: se anula lo que no se ha enviado
    update connect_reminders set status = 'cancelled'
     where appointment_id = new.id and status = 'scheduled';
  end if;
  return new;
end;
$$;

create trigger trg_appointment_sync_reminders
  after insert or update of status, starts_at on agenda_appointments
  for each row execute function connect_sync_reminders();

-- Toma recordatorios vencidos sin que dos ejecuciones manden el mismo
create or replace function connect_claim_due_reminders(p_limit int default 20)
returns setof connect_reminders
language sql security definer set search_path = public as $$
  update connect_reminders r
     set status = 'processing', claimed_at = now()
   where r.id in (
     select id from connect_reminders
      where (status = 'scheduled' and scheduled_for <= now())
         or (status = 'processing' and claimed_at < now() - interval '10 minutes')
      order by scheduled_for
      limit p_limit
      for update skip locked)
  returning r.*;
$$;
revoke execute on function connect_claim_due_reminders(int) from public, anon, authenticated;
grant  execute on function connect_claim_due_reminders(int) to service_role;