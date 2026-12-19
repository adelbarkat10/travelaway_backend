require('dotenv').config();
const bcrypt = require('bcryptjs');
const {
  sequelize,
  Destination,
  Hotel,
  RoomType,
  RoomPricing,
  HotelImage,
  HotelAmenity,
  Admin,
} = require('../models');

const seed = async () => {
  if (process.env.ALLOW_DESTRUCTIVE_SEED !== 'true') {
    console.error('Refusing to run seed: this script drops existing tables/data. Set ALLOW_DESTRUCTIVE_SEED=true only on a disposable development database.');
    process.exitCode = 1;
    return;
  }
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const adminName = process.env.SEED_ADMIN_NAME || 'TravelAway Admin';

  if (!adminEmail || !adminPassword || adminPassword.length < 12) {
    console.error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (at least 12 characters) before running the seed.');
    process.exitCode = 1;
    return;
  }

  try {
    await sequelize.sync({ force: true });
    console.log('🗑️  تم مسح الجداول القديمة');

    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await Admin.create({
      name: adminName,
      email: adminEmail,
      password_hash: passwordHash,
    });
    console.log('✅ تم إنشاء حساب الأدمن');

    const sharm = await Destination.create({
      name: 'شرم الشيخ',
      image_url: 'https://placehold.co/600x400?text=Sharm+El+Sheikh',
    });

    const hotel = await Hotel.create({
      destination_id: sharm.id,
      name: 'جاز شرم دريمز',
      stars: 5,
      description: 'فندق فاخر على البحر مباشرة',
      whatsapp_number: '201000000000',
    });

    await HotelImage.bulkCreate([
      { hotel_id: hotel.id, image_url: 'https://placehold.co/800x500?text=Hotel+1', display_order: 0 },
      { hotel_id: hotel.id, image_url: 'https://placehold.co/800x500?text=Hotel+2', display_order: 1 },
    ]);

    await HotelAmenity.bulkCreate([
      { hotel_id: hotel.id, label: 'واي فاي' },
      { hotel_id: hotel.id, label: 'حمام سباحة' },
      { hotel_id: hotel.id, label: 'سبا' },
    ]);

    const roomType = await RoomType.create({
      hotel_id: hotel.id,
      name: 'غرفة دابل بإطلالة بحرية',
      max_adults: 2,
      max_children: 2,
    });

    await RoomPricing.bulkCreate([
      { room_type_id: roomType.id, board_type: 'إفطار', price_per_night: 3200 },
      { room_type_id: roomType.id, board_type: 'نصف إقامة', price_per_night: 3800 },
    ]);

    console.log('✅ تم إنشاء بيانات تجريبية بنجاح');
    console.log(`Admin account created for ${adminEmail}`);
    process.exit(0);
  } catch (error) {
    console.error('❌ فشل إنشاء البيانات التجريبية:', error);
    process.exit(1);
  }
};

seed();
