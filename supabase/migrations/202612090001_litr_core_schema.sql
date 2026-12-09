-- ============================================================================
-- Litr — Core Multi-Station Fuel Operations Schema, RLS, Triggers & RPCs
-- Aligned to security-baseline.yaml v0.1.0 (HIGH / FULL)
-- Controls: CTL-AUTHZ-001, CTL-INP-001, CTL-API-001, CTL-FILE-001, CTL-LOG-001
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Enums
-- ----------------------------------------------------------------------------
create type public.user_role as enum ('owner', 'manager', 'attendant');
create type public.fuel_code as enum ('PMS', 'AGO', 'DPK', 'LPG');
create type public.pump_status as enum ('dispensing', 'idle', 'maintenance', 'offline');
create type public.shift_status as enum ('open', 'closed', 'reconciled');
create type public.variance_severity as enum ('ok', 'warning', 'critical');
create type public.delivery_status as enum ('en_route', 'received_verified', 'flagged');

-- ----------------------------------------------------------------------------
-- 2. Tenancy & Staff Access
-- ----------------------------------------------------------------------------
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  currency text not null default 'GHS',
  volume_variance_threshold_pct numeric(5,2) not null default 0.50 check (volume_variance_threshold_pct >= 0),
  cash_variance_threshold_amount numeric(12,2) not null default 50.00 check (cash_variance_threshold_amount >= 0),
  created_at timestamptz not null default now()
);

create table public.stations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (char_length(trim(name)) >= 2),
  code text not null,
  city text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (organization_id, code)
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  created_at timestamptz not null default now()
);

create table public.station_memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  station_id uuid references public.stations(id) on delete cascade, -- NULL means org-wide (owner)
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.user_role not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (organization_id, station_id, user_id)
);

-- ----------------------------------------------------------------------------
-- 3. Station Assets: Fuel Products, Tanks, Pumps
-- ----------------------------------------------------------------------------
create table public.fuel_products (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  station_id uuid not null references public.stations(id) on delete cascade,
  code public.fuel_code not null,
  name text not null,
  unit_price numeric(10,2) not null check (unit_price > 0),
  scheduled_price numeric(10,2) check (scheduled_price is null or scheduled_price > 0),
  scheduled_effective_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (station_id, code)
);

create table public.tanks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  station_id uuid not null references public.stations(id) on delete cascade,
  fuel_product_id uuid not null references public.fuel_products(id),
  label text not null,
  capacity_litres numeric(12,2) not null check (capacity_litres > 0),
  current_litres numeric(12,2) not null default 0 check (current_litres >= 0),
  reorder_level_litres numeric(12,2) not null default 0 check (reorder_level_litres >= 0),
  water_level_mm numeric(6,2) not null default 0 check (water_level_mm >= 0),
  temperature_c numeric(5,2) not null default 25.0,
  updated_at timestamptz not null default now()
);

create table public.pumps (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  station_id uuid not null references public.stations(id) on delete cascade,
  tank_id uuid not null references public.tanks(id),
  fuel_product_id uuid not null references public.fuel_products(id),
  label text not null,
  nozzle_label text not null default 'Nozzle A',
  status public.pump_status not null default 'idle',
  electronic_totalizer numeric(14,2) not null default 0 check (electronic_totalizer >= 0),
  mechanical_totalizer numeric(14,2) not null default 0 check (mechanical_totalizer >= 0),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. Operations: Shifts, Pump Readings, Payments, Dips, Deliveries
-- ----------------------------------------------------------------------------
create table public.shifts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  station_id uuid not null references public.stations(id) on delete cascade,
  name text not null,
  opened_by uuid not null references auth.users(id),
  closed_by uuid references auth.users(id),
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  status public.shift_status not null default 'open',
  close_idempotency_key uuid unique,
  meter_readings_recorded boolean not null default false,
  cash_count_verified boolean not null default false,
  pos_receipts_matched boolean not null default false
);

create table public.pump_readings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  station_id uuid not null references public.stations(id) on delete cascade,
  shift_id uuid not null references public.shifts(id) on delete restrict,
  pump_id uuid not null references public.pumps(id) on delete restrict,
  attendant_id uuid not null references auth.users(id),
  opening_meter numeric(14,2) not null check (opening_meter >= 0),
  closing_meter numeric(14,2) not null check (closing_meter >= opening_meter),
  unit_price numeric(10,2) not null check (unit_price > 0),
  litres_dispensed numeric(14,2) generated always as (closing_meter - opening_meter) stored,
  expected_amount numeric(14,2) generated always as ((closing_meter - opening_meter) * unit_price) stored,
  idempotency_key uuid unique,
  created_at timestamptz not null default now()
);

create table public.shift_payments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  station_id uuid not null references public.stations(id) on delete cascade,
  shift_id uuid not null references public.shifts(id) on delete restrict unique,
  cash_amount numeric(14,2) not null default 0 check (cash_amount >= 0),
  card_amount numeric(14,2) not null default 0 check (card_amount >= 0),
  mobile_money_amount numeric(14,2) not null default 0 check (mobile_money_amount >= 0),
  credit_amount numeric(14,2) not null default 0 check (credit_amount >= 0),
  total_collected numeric(14,2) generated always as (cash_amount + card_amount + mobile_money_amount + credit_amount) stored,
  recorded_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.tank_dips (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  station_id uuid not null references public.stations(id) on delete cascade,
  shift_id uuid references public.shifts(id) on delete restrict,
  tank_id uuid not null references public.tanks(id) on delete restrict,
  reading_kind text not null check (reading_kind in ('opening', 'closing', 'spot')),
  manual_dip_litres numeric(12,2) not null check (manual_dip_litres >= 0),
  digital_atg_litres numeric(12,2) check (digital_atg_litres is null or digital_atg_litres >= 0),
  water_level_mm numeric(6,2) not null default 0 check (water_level_mm >= 0),
  evidence_path text,
  recorded_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.fuel_deliveries (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  station_id uuid not null references public.stations(id) on delete cascade,
  tank_id uuid not null references public.tanks(id) on delete restrict,
  supplier_name text not null,
  truck_number text not null,
  waybill_number text not null,
  ordered_litres numeric(12,2) not null check (ordered_litres > 0),
  pre_delivery_atg numeric(12,2) not null check (pre_delivery_atg >= 0),
  post_delivery_atg numeric(12,2) not null check (post_delivery_atg >= pre_delivery_atg),
  net_gained_litres numeric(12,2) generated always as (post_delivery_atg - pre_delivery_atg) stored,
  variance_litres numeric(12,2) generated always as ((post_delivery_atg - pre_delivery_atg) - ordered_litres) stored,
  temperature_c numeric(5,2),
  density_gcm3 numeric(6,4),
  waybill_evidence_path text,
  status public.delivery_status not null default 'received_verified',
  idempotency_key uuid unique,
  recorded_by uuid not null references auth.users(id),
  delivered_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. Loss Prevention: Reconciliations, Append-Only Adjustments & Audit Logs
-- ----------------------------------------------------------------------------
create table public.shift_reconciliations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  station_id uuid not null references public.stations(id) on delete cascade,
  shift_id uuid not null references public.shifts(id) on delete restrict unique,
  pump_dispensed_litres numeric(14,2) not null,
  tank_drawdown_litres numeric(14,2) not null,
  volume_variance_litres numeric(14,2) not null,
  volume_variance_pct numeric(7,2) not null,
  expected_revenue numeric(14,2) not null,
  collected_revenue numeric(14,2) not null,
  cash_variance_amount numeric(14,2) not null,
  severity public.variance_severity not null,
  created_at timestamptz not null default now()
);

create table public.variance_adjustments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  station_id uuid not null references public.stations(id) on delete cascade,
  reconciliation_id uuid not null references public.shift_reconciliations(id) on delete restrict,
  reason text not null check (char_length(trim(reason)) >= 5),
  adjusted_litres numeric(14,2) not null default 0,
  adjusted_amount numeric(14,2) not null default 0,
  approved_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  station_id uuid references public.stations(id) on delete set null,
  actor_id uuid references auth.users(id),
  action text not null,
  entity_table text not null,
  entity_id uuid not null,
  summary jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. Immutability Triggers (CTL-INP-001 & CTL-LOG-001)
-- ----------------------------------------------------------------------------
create or replace function public.prevent_mutation_on_immutable_ledger()
returns trigger
language plpgsql
as $$
begin
  raise exception 'Immutable ledger table %.% cannot be updated or deleted', tg_table_schema, tg_table_name;
end;
$$;

create trigger trg_audit_logs_immutable
  before update or delete on public.audit_logs
  for each row execute function public.prevent_mutation_on_immutable_ledger();

create trigger trg_variance_adjustments_immutable
  before update or delete on public.variance_adjustments
  for each row execute function public.prevent_mutation_on_immutable_ledger();

create or replace function public.prevent_closed_shift_edit()
returns trigger
language plpgsql
as $$
declare
  v_status public.shift_status;
begin
  if tg_table_name = 'shifts' then
    if old.status in ('closed', 'reconciled') then
      raise exception 'Closed or reconciled shifts cannot be modified or deleted';
    end if;
    return new;
  end if;

  select status into v_status from public.shifts where id = coalesce(old.shift_id, new.shift_id);
  if v_status in ('closed', 'reconciled') then
    raise exception 'Cannot modify records belonging to a closed or reconciled shift';
  end if;
  return coalesce(new, old);
end;
$$;

create trigger trg_shifts_lock_closed
  before update or delete on public.shifts
  for each row execute function public.prevent_closed_shift_edit();

create trigger trg_pump_readings_lock_closed
  before insert or update or delete on public.pump_readings
  for each row execute function public.prevent_closed_shift_edit();

-- ----------------------------------------------------------------------------
-- 7. Authorization Helper Functions (CTL-AUTHZ-001)
-- ----------------------------------------------------------------------------
create or replace function public.is_org_owner(p_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.station_memberships m
    where m.user_id = auth.uid()
      and m.organization_id = p_org_id
      and m.role = 'owner'
      and m.active = true
  );
$$;

create or replace function public.has_station_access(p_org_id uuid, p_station_id uuid, p_roles public.user_role[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.station_memberships m
    where m.user_id = auth.uid()
      and m.organization_id = p_org_id
      and m.active = true
      and m.role = any(p_roles)
      and (m.station_id is null or m.station_id = p_station_id)
  );
$$;

-- ----------------------------------------------------------------------------
-- 8. Server-Side Shift Close & Reconciliation RPC (CTL-API-001)
-- ----------------------------------------------------------------------------
create or replace function public.close_shift_and_reconcile(
  p_shift_id uuid,
  p_cash_amount numeric,
  p_card_amount numeric,
  p_mobile_money_amount numeric,
  p_credit_amount numeric,
  p_idempotency_key uuid
)
returns public.shift_reconciliations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_shift public.shifts;
  v_org public.organizations;
  v_existing public.shift_reconciliations;
  v_pump_litres numeric := 0;
  v_expected_rev numeric := 0;
  v_opening_dip numeric := 0;
  v_closing_dip numeric := 0;
  v_deliveries numeric := 0;
  v_tank_drawdown numeric := 0;
  v_vol_var numeric := 0;
  v_vol_var_pct numeric := 0;
  v_collected numeric := 0;
  v_cash_var numeric := 0;
  v_severity public.variance_severity := 'ok';
  v_rec public.shift_reconciliations;
begin
  -- Idempotency check
  select r.* into v_existing
  from public.shifts s
  join public.shift_reconciliations r on r.shift_id = s.id
  where s.id = p_shift_id and s.close_idempotency_key = p_idempotency_key;

  if found then
    return v_existing;
  end if;

  select * into v_shift from public.shifts where id = p_shift_id for update;
  if not found then
    raise exception 'Shift not found';
  end if;

  if not public.has_station_access(v_shift.organization_id, v_shift.station_id, array['owner','manager']::public.user_role[]) then
    raise exception 'Forbidden: only Station Managers or Owners can close a shift';
  end if;

  if v_shift.status <> 'open' then
    raise exception 'Shift is already %', v_shift.status;
  end if;

  select * into v_org from public.organizations where id = v_shift.organization_id;

  select coalesce(sum(litres_dispensed), 0), coalesce(sum(expected_amount), 0)
    into v_pump_litres, v_expected_rev
  from public.pump_readings
  where shift_id = p_shift_id;

  select coalesce(sum(manual_dip_litres), 0) into v_opening_dip
  from public.tank_dips where shift_id = p_shift_id and reading_kind = 'opening';

  select coalesce(sum(manual_dip_litres), 0) into v_closing_dip
  from public.tank_dips where shift_id = p_shift_id and reading_kind = 'closing';

  select coalesce(sum(net_gained_litres), 0) into v_deliveries
  from public.fuel_deliveries
  where station_id = v_shift.station_id
    and delivered_at >= v_shift.opened_at
    and delivered_at <= now();

  v_tank_drawdown := v_opening_dip + v_deliveries - v_closing_dip;
  v_vol_var := round(v_pump_litres - v_tank_drawdown, 2);
  v_vol_var_pct := case when v_pump_litres > 0 then round((v_vol_var / v_pump_litres) * 100, 2) else 0 end;

  insert into public.shift_payments (
    organization_id, station_id, shift_id,
    cash_amount, card_amount, mobile_money_amount, credit_amount, recorded_by
  ) values (
    v_shift.organization_id, v_shift.station_id, p_shift_id,
    p_cash_amount, p_card_amount, p_mobile_money_amount, p_credit_amount, auth.uid()
  );

  v_collected := p_cash_amount + p_card_amount + p_mobile_money_amount + p_credit_amount;
  v_cash_var := round(v_collected - v_expected_rev, 2);

  if abs(v_vol_var_pct) > (v_org.volume_variance_threshold_pct * 2)
     or abs(v_cash_var) > (v_org.cash_variance_threshold_amount * 2) then
    v_severity := 'critical';
  elsif abs(v_vol_var_pct) > v_org.volume_variance_threshold_pct
     or abs(v_cash_var) > v_org.cash_variance_threshold_amount then
    v_severity := 'warning';
  end if;

  insert into public.shift_reconciliations (
    organization_id, station_id, shift_id,
    pump_dispensed_litres, tank_drawdown_litres,
    volume_variance_litres, volume_variance_pct,
    expected_revenue, collected_revenue, cash_variance_amount, severity
  ) values (
    v_shift.organization_id, v_shift.station_id, p_shift_id,
    v_pump_litres, v_tank_drawdown,
    v_vol_var, v_vol_var_pct,
    v_expected_rev, v_collected, v_cash_var, v_severity
  ) returning * into v_rec;

  update public.shifts
  set status = 'reconciled',
      closed_by = auth.uid(),
      closed_at = now(),
      close_idempotency_key = p_idempotency_key,
      meter_readings_recorded = true,
      cash_count_verified = true,
      pos_receipts_matched = true
  where id = p_shift_id;

  insert into public.audit_logs (organization_id, station_id, actor_id, action, entity_table, entity_id, summary)
  values (
    v_shift.organization_id, v_shift.station_id, auth.uid(),
    'SHIFT_RECONCILED', 'shifts', p_shift_id,
    jsonb_build_object(
      'pump_litres', v_pump_litres,
      'volume_variance_pct', v_vol_var_pct,
      'cash_variance', v_cash_var,
      'severity', v_severity
    )
  );

  return v_rec;
end;
$$;

-- ----------------------------------------------------------------------------
-- 9. Default-Deny Row Level Security Policies (CTL-AUTHZ-001)
-- ----------------------------------------------------------------------------
alter table public.organizations enable row level security;
alter table public.stations enable row level security;
alter table public.profiles enable row level security;
alter table public.station_memberships enable row level security;
alter table public.fuel_products enable row level security;
alter table public.tanks enable row level security;
alter table public.pumps enable row level security;
alter table public.shifts enable row level security;
alter table public.pump_readings enable row level security;
alter table public.shift_payments enable row level security;
alter table public.tank_dips enable row level security;
alter table public.fuel_deliveries enable row level security;
alter table public.shift_reconciliations enable row level security;
alter table public.variance_adjustments enable row level security;
alter table public.audit_logs enable row level security;

-- Profiles: users read/update only their own profile
create policy "profiles_self_select" on public.profiles for select using (id = auth.uid());
create policy "profiles_self_update" on public.profiles for update using (id = auth.uid());

-- Organizations: members read; owners update
create policy "orgs_member_select" on public.organizations for select using (
  exists (select 1 from public.station_memberships m where m.organization_id = id and m.user_id = auth.uid() and m.active)
);
create policy "orgs_owner_update" on public.organizations for update using (public.is_org_owner(id));

-- Stations: assigned members read; owners manage
create policy "stations_member_select" on public.stations for select using (
  public.has_station_access(organization_id, id, array['owner','manager','attendant']::public.user_role[])
);
create policy "stations_owner_write" on public.stations for all using (public.is_org_owner(organization_id));

-- Memberships: self read or owner manage
create policy "memberships_select" on public.station_memberships for select using (
  user_id = auth.uid() or public.is_org_owner(organization_id)
);
create policy "memberships_owner_write" on public.station_memberships for all using (public.is_org_owner(organization_id));

-- Fuel Products, Tanks, Pumps: station members read; owners write prices/assets
create policy "fuel_products_select" on public.fuel_products for select using (
  public.has_station_access(organization_id, station_id, array['owner','manager','attendant']::public.user_role[])
);
create policy "fuel_products_owner_write" on public.fuel_products for all using (public.is_org_owner(organization_id));

create policy "tanks_select" on public.tanks for select using (
  public.has_station_access(organization_id, station_id, array['owner','manager','attendant']::public.user_role[])
);
create policy "tanks_owner_write" on public.tanks for all using (public.is_org_owner(organization_id));

create policy "pumps_select" on public.pumps for select using (
  public.has_station_access(organization_id, station_id, array['owner','manager','attendant']::public.user_role[])
);
create policy "pumps_owner_write" on public.pumps for all using (public.is_org_owner(organization_id));

-- Shifts & Pump Readings
create policy "shifts_select" on public.shifts for select using (
  public.has_station_access(organization_id, station_id, array['owner','manager','attendant']::public.user_role[])
);
create policy "shifts_manager_insert" on public.shifts for insert with check (
  public.has_station_access(organization_id, station_id, array['owner','manager']::public.user_role[])
);

create policy "pump_readings_select" on public.pump_readings for select using (
  public.has_station_access(organization_id, station_id, array['owner','manager']::public.user_role[])
  or (attendant_id = auth.uid() and public.has_station_access(organization_id, station_id, array['attendant']::public.user_role[]))
);
create policy "pump_readings_insert" on public.pump_readings for insert with check (
  attendant_id = auth.uid()
  and public.has_station_access(organization_id, station_id, array['owner','manager','attendant']::public.user_role[])
);

-- Payments, Dips, Deliveries, Reconciliations (Manager & Owner)
create policy "shift_payments_select" on public.shift_payments for select using (
  public.has_station_access(organization_id, station_id, array['owner','manager']::public.user_role[])
);

create policy "tank_dips_select" on public.tank_dips for select using (
  public.has_station_access(organization_id, station_id, array['owner','manager']::public.user_role[])
);
create policy "tank_dips_insert" on public.tank_dips for insert with check (
  recorded_by = auth.uid()
  and public.has_station_access(organization_id, station_id, array['owner','manager']::public.user_role[])
);

create policy "deliveries_select" on public.fuel_deliveries for select using (
  public.has_station_access(organization_id, station_id, array['owner','manager']::public.user_role[])
);
create policy "deliveries_insert" on public.fuel_deliveries for insert with check (
  recorded_by = auth.uid()
  and public.has_station_access(organization_id, station_id, array['owner','manager']::public.user_role[])
);

create policy "reconciliations_select" on public.shift_reconciliations for select using (
  public.has_station_access(organization_id, station_id, array['owner','manager']::public.user_role[])
);

-- Variance Adjustments & Audit Logs (Owner-focused, append-only)
create policy "adjustments_select" on public.variance_adjustments for select using (
  public.has_station_access(organization_id, station_id, array['owner','manager']::public.user_role[])
);
create policy "adjustments_owner_insert" on public.variance_adjustments for insert with check (
  approved_by = auth.uid() and public.is_org_owner(organization_id)
);

create policy "audit_logs_owner_select" on public.audit_logs for select using (
  public.is_org_owner(organization_id)
);

-- ----------------------------------------------------------------------------
-- 10. Private Evidence Storage Bucket (CTL-FILE-001)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'station-evidence',
  'station-evidence',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do nothing;

create policy "evidence_storage_read" on storage.objects for select using (
  bucket_id = 'station-evidence'
  and public.has_station_access(
    (storage.foldername(name))[1]::uuid,
    (storage.foldername(name))[2]::uuid,
    array['owner','manager']::public.user_role[]
  )
);

create policy "evidence_storage_insert" on storage.objects for insert with check (
  bucket_id = 'station-evidence'
  and public.has_station_access(
    (storage.foldername(name))[1]::uuid,
    (storage.foldername(name))[2]::uuid,
    array['owner','manager','attendant']::public.user_role[]
  )
);
