// Dijalankan otomatis saat server pertama kali memakai database.
export const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name text NOT NULL, email text NOT NULL UNIQUE, password text NOT NULL,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user','coordinator','admin')), campus_affiliation text,
  deleted_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS waste_categories (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name text NOT NULL UNIQUE, description text, active boolean NOT NULL DEFAULT true);
CREATE TABLE IF NOT EXISTS waste_reports (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, user_id int NOT NULL REFERENCES users(id), title text NOT NULL, description text NOT NULL,
  category_id int NOT NULL REFERENCES waste_categories(id), severity text NOT NULL CHECK (severity IN ('low','medium','high')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','verified','in_progress','resolved_pending_review','resolved','rejected','reopened')),
  revision_note text, rejection_reason text, hide_exact boolean NOT NULL DEFAULT false,
  verified_by int REFERENCES users(id), verified_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS reports_status ON waste_reports(status, created_at);
CREATE INDEX IF NOT EXISTS reports_user ON waste_reports(user_id);
CREATE TABLE IF NOT EXISTS waste_locations (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, report_id int NOT NULL UNIQUE REFERENCES waste_reports(id),
  latitude float8 NOT NULL CHECK (latitude BETWEEN -90 AND 90), longitude float8 NOT NULL CHECK (longitude BETWEEN -180 AND 180), address text);
CREATE INDEX IF NOT EXISTS locations_latlng ON waste_locations(latitude, longitude);
CREATE TABLE IF NOT EXISTS report_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), report_id int NOT NULL REFERENCES waste_reports(id),
  image_type text NOT NULL CHECK (image_type IN ('report','before','after')), mime text NOT NULL, data bytea NOT NULL,
  sort_order int NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS images_report ON report_images(report_id);
CREATE TABLE IF NOT EXISTS report_status_logs (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, report_id int NOT NULL REFERENCES waste_reports(id), status text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS report_conditions (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, report_id int NOT NULL REFERENCES waste_reports(id), user_id int NOT NULL REFERENCES users(id),
  condition text NOT NULL CHECK (condition IN ('same','worse','clean','dirty_again','invalid')), note text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS report_verifications (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, report_id int NOT NULL REFERENCES waste_reports(id), admin_id int NOT NULL REFERENCES users(id),
  action text NOT NULL, notes text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS cleanup_activities (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, report_id int NOT NULL REFERENCES waste_reports(id), organizer_id int NOT NULL REFERENCES users(id),
  title text NOT NULL, description text NOT NULL, location_text text NOT NULL, starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL,
  capacity int NOT NULL CHECK (capacity > 0), equipment text, safety_notes text, contact text,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','ongoing','completed','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), CHECK (ends_at > starts_at));
CREATE UNIQUE INDEX IF NOT EXISTS one_active_activity ON cleanup_activities(report_id) WHERE status IN ('scheduled','ongoing');
CREATE TABLE IF NOT EXISTS activity_participants (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, activity_id int NOT NULL REFERENCES cleanup_activities(id), user_id int NOT NULL REFERENCES users(id),
  status text NOT NULL DEFAULT 'joined' CHECK (status IN ('joined','attended')), joined_at timestamptz NOT NULL DEFAULT now(), UNIQUE (activity_id, user_id));
CREATE TABLE IF NOT EXISTS cleanup_results (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, activity_id int NOT NULL REFERENCES cleanup_activities(id),
  before_image_id uuid NOT NULL REFERENCES report_images(id), after_image_id uuid NOT NULL REFERENCES report_images(id),
  notes text NOT NULL, disposal_method text NOT NULL, waste_weight_kg numeric(8,2) CHECK (waste_weight_kg > 0), cleaned_on date NOT NULL,
  submitted_by int NOT NULL REFERENCES users(id), verified_by int REFERENCES users(id), review_notes text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at timestamptz NOT NULL DEFAULT now(), verified_at timestamptz);
CREATE UNIQUE INDEX IF NOT EXISTS one_open_result ON cleanup_results(activity_id) WHERE status IN ('pending','approved');
CREATE TABLE IF NOT EXISTS audit_logs (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, actor_id int NOT NULL REFERENCES users(id), action text NOT NULL, entity_type text NOT NULL, entity_id int NOT NULL,
  before_json jsonb, after_json jsonb, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS rate_limits (key text PRIMARY KEY, window_start timestamptz NOT NULL, hits int NOT NULL);
ALTER TABLE waste_reports ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE waste_reports ADD COLUMN IF NOT EXISTS guest_name text;
ALTER TABLE waste_reports ADD COLUMN IF NOT EXISTS guest_key uuid;
INSERT INTO waste_categories (name, description)
SELECT * FROM (VALUES ('Plastik','Botol, kantong, kemasan'),('Organik','Sisa makanan, daun, ranting'),('Campuran','Beberapa jenis bercampur'),
  ('Konstruksi','Puing, semen, kayu bangunan'),('Elektronik/khusus','Baterai, lampu, kabel, perangkat rusak'),('Lainnya','Tidak termasuk kategori lain')) v
WHERE NOT EXISTS (SELECT 1 FROM waste_categories);
`
