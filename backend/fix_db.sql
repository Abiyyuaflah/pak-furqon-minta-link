ALTER TABLE "DocumentationGallery" ADD COLUMN IF NOT EXISTS "description" TEXT;
ALTER TABLE "DocumentationGallery" ADD COLUMN IF NOT EXISTS "category" TEXT;
ALTER TABLE "DocumentationGallery" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Create default pages if they don't exist
INSERT INTO "Page" (id, slug, title, sections, "isPublished", "createdAt", "updatedAt")
VALUES 
  ('seed-home', 'home', 'Home', '{}', true, NOW(), NOW()),
  ('seed-about', 'tentang-kami', 'Tentang Kami', '{}', true, NOW(), NOW()),
  ('seed-services', 'layanan', 'Layanan', '{}', true, NOW(), NOW()),
  ('seed-experience', 'pengalaman', 'Pengalaman', '{}', true, NOW(), NOW())
ON CONFLICT (slug) DO UPDATE SET "isPublished" = true;
