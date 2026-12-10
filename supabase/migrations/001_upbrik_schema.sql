-- ============================================================================
-- 績木 Upbrik — Multi-Tenant PostgreSQL / Supabase Production Schema
-- Supports: Multi-Dimensional Org Units, Native Asian i18n + Tenant Glossary,
-- LMS + ILT + Dynamic Assignment Engine, Modular Performance Reviews,
-- Calibration, Competencies + IDP, TTQS Compliance & Audit Logs.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Tenants & Localization / Custom Glossary
create table if not exists tenants (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  default_locale text not null default 'zh-TW',
  supported_locales text[] not null default array['zh-TW', 'en', 'zh-CN', 'ja-JP'],
  fiscal_year_start_month int not null default 1 check (fiscal_year_start_month between 1 and 12),
  annual_statutory_hours numeric(5,1) not null default 12.0,
  custom_glossary jsonb not null default '{}'::jsonb,
  branding jsonb not null default '{"primaryColor": "#D95D39"}'::jsonb,
  created_at timestamptz not null default now()
);

-- 2. Multi-Dimensional Organizational Units (Company, Division, Position, Grade, Location)
create table if not exists org_units (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  ou_type text not null check (ou_type in ('company', 'division', 'position', 'grade', 'location')),
  code text not null,
  name text not null,
  parent_id uuid references org_units(id) on delete set null,
  default_locale text,
  metadata jsonb not null default '{}'::jsonb,
  unique (tenant_id, ou_type, code)
);

-- 3. Users & RBAC
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  employee_no text not null,
  full_name text not null,
  english_name text,
  email text not null,
  role text not null check (role in ('hr_admin', 'manager', 'employee')),
  company_ou_id uuid references org_units(id),
  division_ou_id uuid references org_units(id),
  position_ou_id uuid references org_units(id),
  grade_ou_id uuid references org_units(id),
  location_ou_id uuid references org_units(id),
  manager_id uuid references users(id),
  hire_date date not null,
  ui_locale text not null default 'zh-TW',
  preferred_content_locales text[] not null default array['zh-TW', 'en'],
  status text not null default 'active' check (status in ('active', 'on_leave', 'terminated')),
  unique (tenant_id, email)
);

-- 4. Learning Catalog (Online SCORM/Video/Doc, ILT Event, Test, Certification)
create table if not exists courses (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  code text not null,
  title text not null,
  description text,
  course_type text not null check (course_type in ('online', 'ilt', 'test', 'certification', 'curriculum')),
  content_locale text not null default 'zh-TW',
  category text not null,
  duration_hours numeric(5,1) not null default 1.0,
  is_statutory boolean not null default false,
  validity_months int,
  pass_score int default 80,
  competency_ids uuid[] not null default '{}',
  created_at timestamptz not null default now()
);

-- 5. ILT Sessions (Physical / Hybrid Classes with QR Check-in)
create table if not exists ilt_sessions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  locator_code text not null,
  instructor_name text not null,
  location_name text not null,
  start_at timestamptz not null,
  end_at timestamptz not null,
  capacity int not null default 30,
  qr_checkin_token text not null,
  status text not null default 'scheduled' check (status in ('scheduled', 'in_progress', 'completed', 'cancelled'))
);

-- 6. Dynamic Assignment Rules Engine
create table if not exists assignment_rules (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null,
  course_id uuid not null references courses(id) on delete cascade,
  criteria jsonb not null, -- { divisionIds, locationIds, gradeIds, maxTenureDays, roleFilter }
  due_in_days int not null default 30,
  is_dynamic boolean not null default true,
  is_active boolean not null default true,
  last_run_at timestamptz
);

-- 7. Learning Enrollments & Transcripts (L1 Satisfaction & L2 Test Scores)
create table if not exists enrollments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  session_id uuid references ilt_sessions(id),
  rule_id uuid references assignment_rules(id),
  status text not null check (status in ('assigned', 'in_progress', 'completed', 'overdue', 'exempted')),
  progress_pct int not null default 0 check (progress_pct between 0 and 100),
  assigned_at timestamptz not null default now(),
  due_date date,
  completed_at timestamptz,
  expires_at date,
  l1_rating numeric(2,1),
  l2_pre_score int,
  l2_post_score int,
  checked_in_via_qr boolean not null default false
);

-- 8. External Training & Budget Requests
create table if not exists external_training_requests (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  course_title text not null,
  provider_name text not null,
  training_date date not null,
  hours numeric(5,1) not null,
  estimated_cost numeric(12,2) not null,
  currency text not null default 'TWD',
  justification text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  approver_id uuid references users(id),
  decided_at timestamptz
);

-- 9. Goals (OKR / KPI with Weight Validation & Alignment)
create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  parent_goal_id uuid references goals(id) on delete set null,
  cycle_label text not null,
  framework text not null check (framework in ('OKR', 'KPI')),
  title text not null,
  metric_target text not null,
  weight_pct int not null check (weight_pct between 0 and 100),
  progress_pct int not null default 0 check (progress_pct between 0 and 100),
  approval_status text not null default 'draft' check (approval_status in ('draft', 'pending', 'approved', 'rejected')),
  updated_at timestamptz not null default now()
);

-- 10. Modular Performance Review Templates (Upbrik Form Builder)
create table if not exists review_templates (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null,
  category text not null check (category in ('annual', 'mid_year', 'probation', 'pip', 'promotion', 'matrix_pm')),
  version text not null default '1.0',
  sections jsonb not null, -- Ordered array of BrickSection objects
  created_at timestamptz not null default now()
);

-- 11. Review Cycles & Individual Review Assignments (with HR Rescue Operations)
create table if not exists review_cycles (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null,
  template_id uuid not null references review_templates(id),
  start_date date not null,
  due_date date not null,
  target_distribution jsonb not null default '{"S":10,"A":20,"B":50,"C":15,"D":5}'::jsonb,
  status text not null default 'active' check (status in ('draft', 'active', 'calibrating', 'closed'))
);

create table if not exists review_assignments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  cycle_id uuid not null references review_cycles(id) on delete cascade,
  employee_id uuid not null references users(id),
  manager_id uuid not null references users(id),
  matrix_evaluator_id uuid references users(id),
  co_planner_ids uuid[] not null default '{}',
  current_step text not null check (current_step in ('self_review', 'manager_review', 'matrix_review', 'calibration', 'completed')),
  due_date date not null,
  self_score numeric(4,2),
  manager_score numeric(4,2),
  matrix_score numeric(4,2),
  final_score numeric(4,2),
  calibrated_grade text check (calibrated_grade in ('S', 'A', 'B', 'C', 'D')),
  responses jsonb not null default '{}'::jsonb,
  audit_trail jsonb not null default '[]'::jsonb
);

-- 12. Competencies & Individual Development Plans (IDP)
create table if not exists competencies (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null,
  category text not null check (category in ('core', 'leadership', 'functional')),
  description text,
  scale_max int not null default 5
);

create table if not exists idp_items (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  competency_id uuid references competencies(id),
  linked_course_id uuid references courses(id),
  title text not null,
  action_plan text not null,
  due_date date not null,
  status text not null default 'planned' check (status in ('planned', 'in_progress', 'completed'))
);

-- 13. Row-Level Security (RLS) Baseline
alter table tenants enable row level security;
alter table org_units enable row level security;
alter table users enable row level security;
alter table courses enable row level security;
alter table enrollments enable row level security;
alter table goals enable row level security;
alter table review_assignments enable row level security;
