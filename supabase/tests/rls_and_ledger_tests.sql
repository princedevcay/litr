-- ============================================================================
-- Litr — RLS Cross-Tenant & Immutable Ledger Verification Suite (CTL-AUTHZ-001, CTL-INP-001)
-- Run against local Supabase Postgres:
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls_and_ledger_tests.sql
-- ============================================================================

begin;

do $$
declare
  v_org_a uuid := gen_random_uuid();
  v_org_b uuid := gen_random_uuid();
  v_st_a  uuid := gen_random_uuid();
  v_st_b  uuid := gen_random_uuid();
  v_owner_a uuid := gen_random_uuid();
  v_owner_b uuid := gen_random_uuid();
  v_audit_id uuid;
  v_visible_count int;
begin
  -- Seed two isolated organizations & stations as superuser
  insert into auth.users (id, email) values (v_owner_a, 'owner-a@test.litr'), (v_owner_b, 'owner-b@test.litr');
  insert into public.organizations (id, name) values (v_org_a, 'Org A Energy'), (v_org_b, 'Org B Fuels');
  insert into public.stations (id, organization_id, name, code) values
    (v_st_a, v_org_a, 'Station A1', 'ST-A1'),
    (v_st_b, v_org_b, 'Station B1', 'ST-B1');
  insert into public.station_memberships (organization_id, station_id, user_id, role) values
    (v_org_a, null, v_owner_a, 'owner'),
    (v_org_b, null, v_owner_b, 'owner');

  -- 1. Verify audit_logs immutability trigger (CTL-LOG-001)
  insert into public.audit_logs (organization_id, station_id, actor_id, action, entity_table, entity_id)
  values (v_org_a, v_st_a, v_owner_a, 'TEST_EVENT', 'stations', v_st_a)
  returning id into v_audit_id;

  begin
    delete from public.audit_logs where id = v_audit_id;
    raise exception 'FAIL: audit_logs DELETE should have been blocked by trigger';
  exception when others then
    if sqlerrm not like '%Immutable ledger%' then
      raise;
    end if;
  end;

  -- 2. Verify cross-tenant RLS isolation for Owner A (CTL-AUTHZ-001)
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', v_owner_a::text, true);

  select count(*) into v_visible_count from public.stations where id = v_st_b;
  if v_visible_count <> 0 then
    raise exception 'FAIL: Owner A saw Station B (% rows)', v_visible_count;
  end if;

  select count(*) into v_visible_count from public.stations where id = v_st_a;
  if v_visible_count <> 1 then
    raise exception 'FAIL: Owner A should see Station A (% rows)', v_visible_count;
  end if;

  raise notice 'PASS: Cross-tenant RLS and immutable audit ledger checks succeeded.';
end;
$$;

rollback;
