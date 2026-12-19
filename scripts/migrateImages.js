require('dotenv').config();

const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const { v2: cloudinary } = require('cloudinary');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadsDir = path.join(__dirname, '..', 'uploads');

const localDb = new Client({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

const supabaseDb = new Client({
  host: process.env.SUPABASE_DB_HOST,
  port: Number(process.env.SUPABASE_DB_PORT),
  database: process.env.SUPABASE_DB_NAME,
  user: process.env.SUPABASE_DB_USER,
  password: process.env.SUPABASE_DB_PASSWORD,
  ssl: { rejectUnauthorized: false },
});

const uploadToCloudinary = (filePath, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    fs.createReadStream(filePath).pipe(stream);
  });

async function migrateTable(tableName, folder) {
  const result = await localDb.query(`
    SELECT id, image_url
    FROM ${tableName}
    WHERE image_url LIKE '/uploads/%'
    ORDER BY id
  `);

  console.log(`\n${tableName}: ${result.rows.length} صورة`);

  for (const row of result.rows) {
    const filename = path.basename(row.image_url);
    const filePath = path.join(uploadsDir, filename);

    if (!fs.existsSync(filePath)) {
      console.log(`❌ الملف غير موجود: ${filename}`);
      continue;
    }

    console.log(`⬆️ رفع: ${filename}`);

    const uploaded = await uploadToCloudinary(filePath, folder);

    await supabaseDb.query(
      `UPDATE ${tableName}
       SET image_url = $1
       WHERE id = $2`,
      [uploaded.secure_url, row.id]
    );

    console.log(`✅ تم تحديث ID ${row.id}`);
  }
}

async function main() {
  try {
    await localDb.connect();
    await supabaseDb.connect();

    console.log('✅ اتصلنا بقاعدة البيانات المحلية');
    console.log('✅ اتصلنا بـ Supabase');

    await migrateTable('destinations', 'travelaway/destinations');
    await migrateTable('hotel_images', 'travelaway/hotels');

    console.log('\n🎉 تم نقل الصور وتحديث روابطها بنجاح');
  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    process.exitCode = 1;
  } finally {
    await localDb.end().catch(() => {});
    await supabaseDb.end().catch(() => {});
  }
}

main();