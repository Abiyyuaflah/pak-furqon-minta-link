INSERT INTO "Service" (id, slug, title, "shortDescription", "fullDescription", icon, "isActive", "createdAt", "updatedAt")
VALUES 
  ('s1', 'it-consultation', 'IT Consultation', 'Strategi teknologi yang selaras dengan visi bisnis Anda.', 'Detail IT Consultation...', 'lightbulb', true, NOW(), NOW()),
  ('s2', 'data-analysis', 'Data Analysis', 'Mengolah data mentah menjadi wawasan berharga.', 'Detail Data Analysis...', 'analytics', true, NOW(), NOW()),
  ('s3', 'app-development', 'Application Development', 'Pengembangan solusi perangkat lunak kustom.', 'Detail App Development...', 'developer_mode', true, NOW(), NOW()),
  ('s4', 'event-organizer', 'Event Organizer', 'Mewujudkan acara impian Anda dengan profesional.', 'Detail Event Organizer...', 'calendar_today', true, NOW(), NOW()),
  ('s5', 'survei', 'Survei', 'Dapatkan wawasan berharga melalui survei ilmiah.', 'Detail Survei...', 'fact_check', true, NOW(), NOW()),
  ('s6', 'riset-pasar', 'Riset Pasar', 'Pahami tren pasar untuk keunggulan bisnis.', 'Detail Riset Pasar...', 'insights', true, NOW(), NOW())
ON CONFLICT (slug) DO NOTHING;
