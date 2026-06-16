import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const DOMAIN = 'wahanadata.co.id';
const OLD_WP_DOMAIN = 'old.wahanadata.co.id';

async function fixImgUrls() {
  console.log('🔄 Fixing /img/ references...');

  try {
    const tables = [
      { name: 'project', field: 'imageUrl' },
      { name: 'article', field: 'featuredImage' },
      { name: 'documentationGallery', field: 'url' },
      { name: 'experiencePartner', field: 'logoUrl' },
      { name: 'partner', field: 'logo' },
      { name: 'partner', field: 'image' },
      { name: 'siteConfig', field: 'value' }
    ];

    for (const table of tables) {
      const records = await (prisma as any)[table.name].findMany({
        where: { [table.field]: { contains: '/img/' } }
      });

      console.log(`Found ${records.length} records in ${table.name}.${table.field} with /img/ URLs.`);
      
      for (const record of records) {
        const currentUrl = record[table.field];
        // Jika URL mengandung domain utama dan folder /img/
        if (currentUrl && currentUrl.includes(DOMAIN) && !currentUrl.includes(OLD_WP_DOMAIN)) {
          const newUrl = currentUrl.replace(DOMAIN, OLD_WP_DOMAIN);
          
          // Khusus siteConfig, primary key-nya adalah 'key' bukan 'id'
          const whereClause = table.name === 'siteConfig' ? { key: record.key } : { id: record.id };
          
          await (prisma as any)[table.name].update({
            where: whereClause,
            data: { [table.field]: newUrl }
          });
        }
      }
    }

    console.log('✅ /img/ URL migration completed successfully!');
  } catch (error) {
    console.error('❌ Error during /img/ migration:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixImgUrls();
