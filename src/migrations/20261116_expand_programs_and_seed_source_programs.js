'use strict';
const { DataTypes, QueryTypes } = require('sequelize');

module.exports = {
  name: '20261116_expand_programs_and_seed_source_programs',
  async up(queryInterface, transaction) {
    const table = 'tour_programs';
    const columns = await queryInterface.describeTable(table, { transaction });
    const additions = {
      travel_mode: { type: DataTypes.STRING(20), allowNull: true },
      pricing_details: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
      route_stops: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
      program_notes: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
      source_document_url: { type: DataTypes.TEXT, allowNull: true },
      source_document_name: { type: DataTypes.STRING(240), allowNull: true },
    };
    for (const [name, definition] of Object.entries(additions)) {
      if (!columns[name]) await queryInterface.addColumn(table, name, definition, { transaction });
    }

    const leadColumns = await queryInterface.describeTable('leads', { transaction }).catch(() => ({}));
    const leadAdditions = {
      trip_type: { type: DataTypes.STRING(20), allowNull: true },
      return_date: { type: DataTypes.DATEONLY, allowNull: true },
      infants: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    };
    for (const [name, definition] of Object.entries(leadAdditions)) {
      if (Object.keys(leadColumns).length && !leadColumns[name]) await queryInterface.addColumn('leads', name, definition, { transaction });
    }

    const existing = await queryInterface.sequelize.query(
      'SELECT slug, title_en FROM tour_programs WHERE slug IN (:slugs) OR title_en IN (:titles)',
      { replacements: { slugs: ['istanbul-2026-travel-away', 'aroya-cruise-2026-2027'], titles: ['Travel Away Istanbul 2026', 'AROYA Cruise — 7 Nights'] }, transaction, type: QueryTypes.SELECT },
    );
    const known = new Set(existing.flatMap((row) => [row.slug, row.title_en].filter(Boolean)));
    const programs = [
      {
        slug: 'istanbul-2026-travel-away', title: 'Travel Away Istanbul 2026', title_ar: 'برنامج إسطنبول 2026', title_en: 'Travel Away Istanbul 2026',
        category: 'international', travel_mode: 'air', destination: 'Istanbul', destination_ar: 'إسطنبول', destination_en: 'Istanbul',
        duration_days: 8, duration_nights: 7, price_from: 31990, summary: 'رحلة مباشرة من القاهرة إلى إسطنبول لمدة 8 أيام / 7 ليالي مع إقامة ورحلات سياحية وانتقالات.',
        summary_ar: 'رحلة مباشرة من القاهرة إلى إسطنبول لمدة 8 أيام / 7 ليالي مع إقامة ورحلات سياحية وانتقالات.',
        summary_en: 'Direct Cairo–Istanbul trip for 8 days / 7 nights with hotel stay, sightseeing and transfers.',
        description_ar: 'برنامج Travel Away Istanbul 2026 كما ورد في الملف الأصلي المرفق. يشمل تذاكر الطيران القاهرة–إسطنبول ذهاباً وعودة، إقامة 7 ليالي في الفندق المختار مع الإفطار، الانتقالات من وإلى المطار والفندق، و5 رحلات سياحية وفق البرنامج اليومي. ترتيب الجولات قابل للتغيير حسب جدول التشغيل.',
        description_en: 'Travel Away Istanbul 2026 based on the supplied original brochure. Includes round-trip Cairo–Istanbul flights, 7 hotel nights with breakfast, airport/hotel transfers and five sightseeing tours. Tour order may change according to the operating schedule.',
        cover_image: '/uploads/program-pages/istanbul-2026-page-1.jpg',
        gallery: ['/uploads/program-pages/istanbul-2026-page-1.jpg','/uploads/program-pages/istanbul-2026-page-2.jpg','/uploads/program-pages/istanbul-2026-page-3.jpg'],
        itinerary: [
          { day: 1, title_ar: 'الوصول إلى إسطنبول', title_en: 'Arrival in Istanbul', description_ar: 'الاستقبال في المطار والانتقال إلى الفندق، استلام الغرف والراحة حسب موعد الدخول.', description_en: 'Airport reception and transfer to the hotel; room check-in and rest.' },
          { day: 2, title_ar: 'صبنجة والمعشوقية', title_en: 'Sapanca & Masukiye', description_ar: 'رحلة وسط الطبيعة إلى صبنجة والمعشوقية، وتشمل وجبة غداء.', description_en: 'Nature tour to Sapanca and Masukiye; lunch included.' },
          { day: 3, title_ar: 'جزيرة الأميرات', title_en: 'Princes’ Islands', description_ar: 'رحلة سياحية إلى جزيرة الأميرات، وتشمل وجبة غداء.', description_en: 'Sightseeing trip to the Princes’ Islands; lunch included.' },
          { day: 4, title_ar: 'بورصة', title_en: 'Bursa', description_ar: 'جولة سياحية في مدينة بورصة، وتشمل وجبة غداء.', description_en: 'Sightseeing tour in Bursa; lunch included.' },
          { day: 5, title_ar: 'شيلا وأغوا', title_en: 'Şile & Ağva', description_ar: 'زيارة منطقتي شيلا وأغوا الساحليتين، وتشمل وجبة غداء.', description_en: 'Visit the coastal areas of Şile and Ağva; lunch included.' },
          { day: 6, title_ar: 'سهرة البوسفور', title_en: 'Bosphorus Dinner Cruise', description_ar: 'وقت حر خلال النهار، ثم سهرة على السفينة، وتشمل وجبة عشاء.', description_en: 'Free time during the day, followed by an evening cruise; dinner included.' },
          { day: 7, title_ar: 'يوم حر في إسطنبول', title_en: 'Free Day in Istanbul', description_ar: 'يوم للتسوق أو التجول والاستمتاع بالمدينة. الأنشطة الاختيارية غير مشمولة.', description_en: 'A free day for shopping or exploring the city. Optional activities are not included.' },
          { day: 8, title_ar: 'العودة إلى القاهرة', title_en: 'Return to Cairo', description_ar: 'مغادرة الفندق والانتقال إلى المطار والعودة على رحلة الطيران المباشر.', description_en: 'Hotel check-out, airport transfer and return on the direct flight.' },
        ],
        included_items: [
          { ar: 'تذاكر طيران مباشر القاهرة – إسطنبول – القاهرة', en: 'Direct round-trip Cairo–Istanbul flights' },
          { ar: 'إقامة 7 ليالي في الفندق المختار مع وجبة الإفطار يومياً', en: '7 nights at the selected hotel with daily breakfast' },
          { ar: 'الاستقبال والانتقالات من وإلى المطار والفندق', en: 'Airport and hotel transfers' },
          { ar: '5 رحلات سياحية: 4 وجبات غداء ووجبة عشاء واحدة', en: 'Five sightseeing tours: four lunches and one dinner' },
        ],
        excluded_items: [
          { ar: 'رسوم استخراج التأشيرة التركية', en: 'Turkish visa fees' },
          { ar: 'المصروفات الشخصية والمشتريات', en: 'Personal expenses and shopping' },
          { ar: 'الأنشطة الاختيارية مثل الترفريك والأنشطة الإضافية', en: 'Optional activities such as cable-car rides and extras' },
          { ar: 'رسوم دخول الأماكن غير المشمولة', en: 'Entrance fees to places not included in the package' },
          { ar: 'الوجبات والمشروبات الإضافية', en: 'Additional meals and drinks' },
        ],
        program_notes: [
          { title_ar: 'مميزات شهر العسل', title_en: 'Honeymoon benefits', text_ar: 'استقبال خاص للعروسين مع بوكيه ورد عند الوصول، وشريحة إنترنت مجانية عند الوصول إلى إسطنبول.', text_en: 'Special welcome for the couple with a flower bouquet on arrival, plus a complimentary internet SIM on arrival in Istanbul.' },
          { title_ar: 'سياسة الأطفال', title_en: 'Child policy', text_ar: 'الأطفال أقل من 6 سنوات: الإقامة والرحلات والانتقالات مجاناً. تذاكر الطيران غير مشمولة في الإعفاء، وأسعار الأطفال الآخرين عند الطلب.', text_en: 'Children under 6: accommodation, tours and transfers are free. Airfare is not included in the exemption; rates for other children are on request.' },
          { title_ar: 'ملاحظات مهمة', title_en: 'Important notes', text_ar: 'الأسعار بالجنيه المصري للفرد، وتخضع للتوافر والتأكيد النهائي عند الحجز. ترتيب الجولات قابل للتغيير حسب التشغيل.', text_en: 'Prices are in EGP per person and subject to availability and final confirmation. Tour order may change according to operations.' },
        ],
        pricing_details: [
          { hotel: 'Grand Milan Hotel', category: 'Economy', stars: 3, dbl: 31990, sgl: 37990, currency: 'EGP', unit: 'per_person' },
          { hotel: 'Golden Park Hotel', category: 'Comfort', dbl: 41990, sgl: 55990, currency: 'EGP', unit: 'per_person' },
          { hotel: 'Golden Age Taksim', category: 'Comfort', dbl: 42990, sgl: 58490, currency: 'EGP', unit: 'per_person' },
          { hotel: 'Arts Hotel Taksim', category: 'Comfort', dbl: 44490, sgl: 61990, currency: 'EGP', unit: 'per_person' },
          { hotel: 'Occidental Taksim', category: 'Comfort', dbl: 46990, sgl: 61990, currency: 'EGP', unit: 'per_person' },
          { hotel: 'Elite World Istanbul Taksim', category: 'Luxury', dbl: 52490, sgl: 76490, currency: 'EGP', unit: 'per_person' },
        ],
        source_document_url: '/uploads/program-documents/travel-away-istanbul-2026.pdf', source_document_name: 'Travel Away Istanbul 2026 — 3 pages', currency: 'EGP', is_featured: true, is_visible: true,
      },
      {
        slug: 'aroya-cruise-2026-2027', title: 'AROYA Cruise — 7 Nights', title_ar: 'كروز AROYA — 7 ليالي', title_en: 'AROYA Cruise — 7 Nights',
        category: 'cruise', travel_mode: 'sea', destination: 'Alexandria · Marmaris · Kusadasi (Bodrum) · Istanbul · Alexandria', destination_ar: 'الإسكندرية · مرمريس · كوشاداسي (بودروم) · إسطنبول · الإسكندرية', destination_en: 'Alexandria · Marmaris · Kusadasi (Bodrum) · Istanbul · Alexandria',
        duration_days: 8, duration_nights: 7, summary_ar: 'رحلة بحرية لمدة 7 ليالي على متن AROYA، تنطلق من الإسكندرية مروراً بمرمريس وكوشاداسي وإسطنبول ثم العودة إلى الإسكندرية.',
        summary_en: 'A 7-night AROYA cruise from Alexandria via Marmaris, Kusadasi and Istanbul, returning to Alexandria.',
        description_ar: 'عرض AROYA Cruise وفق الملف المرفق. المسار المعلن: الإسكندرية، مرمريس، كوشاداسي (بودروم)، إسطنبول، ثم الإسكندرية. الملف يوضح أسعار الكابائن حسب تواريخ الإبحار ونوع الإشغال، ولا يتضمن جدولاً يومياً مفصلاً لمواعيد الوصول والمغادرة في كل ميناء.',
        description_en: 'AROYA Cruise offer based on the supplied brochure. Published route: Alexandria, Marmaris, Kusadasi (Bodrum), Istanbul, then Alexandria. The brochure provides cabin prices by sailing date and occupancy, but no detailed daily port arrival/departure timetable.',
        cover_image: '/uploads/program-pages/aroya-cruise-page-1.jpg',
        gallery: ['/uploads/program-pages/aroya-cruise-page-1.jpg','/uploads/program-pages/aroya-cruise-page-2.jpg','/uploads/program-pages/aroya-cruise-page-3.jpg','/uploads/program-pages/aroya-cruise-page-4.jpg'],
        itinerary: [],
        route_stops: [
          { order: 1, name_ar: 'الإسكندرية', name_en: 'Alexandria' },
          { order: 2, name_ar: 'مرمريس', name_en: 'Marmaris' },
          { order: 3, name_ar: 'كوشاداسي (بودروم)', name_en: 'Kusadasi (Bodrum)' },
          { order: 4, name_ar: 'إسطنبول', name_en: 'Istanbul' },
          { order: 5, name_ar: 'الإسكندرية', name_en: 'Alexandria' },
        ],
        included_items: [
          { ar: 'الإقامة الكاملة والمشروبات خلال الوجبات في المطاعم المحددة', en: 'Full board and drinks during meals at selected restaurants' },
          { ar: 'الأطفال دون 12 سنة مجاناً مع فردين بالغين في الكابينة', en: 'Children under 12 free when sharing a cabin with two adults' },
          { ar: 'خصم 60% على الفرد الثاني في الكابينة المزدوجة للبلكون وسويتات الخزامى وفق العرض', en: '60% discount for the second guest in a double Balcony or Superior Suite Khuzama cabin, subject to the offer' },
        ],
        excluded_items: [
          { ar: 'ضرائب ورسوم الموانئ للأطفال: 8,000 جنيه لكل طفل', en: 'Child port taxes and fees: EGP 8,000 per child' },
          { ar: 'رسوم التأشيرات وأي رسوم غير منصوص على شمولها', en: 'Visa fees and any charges not explicitly stated as included' },
        ],
        program_notes: [
          { title_ar: 'عرض الحجز المبكر', title_en: 'Early booking offer', text_ar: 'يسري العرض للحجوزات قبل 30 نوفمبر 2026، ويمكن الحجز على رحلات حتى 29 أبريل 2027.', text_en: 'The early-booking offer applies to bookings made before 30 November 2026, for sailings through 29 April 2027.' },
          { title_ar: 'سياسة الأطفال والرسوم', title_en: 'Children and port fees', text_ar: 'الأطفال دون 12 سنة مجاناً عند الإقامة مع فردين بالغين في الكابينة. تُدفع ضرائب ورسوم الموانئ بقيمة 8,000 جنيه لكل طفل.', text_en: 'Children under 12 travel free when sharing a cabin with two adults. Port taxes and fees of EGP 8,000 apply per child.' },
          { title_ar: 'ملاحظات مهمة', title_en: 'Important notes', text_ar: 'الأسعار بالجنيه المصري للفرد حسب نوع الكابينة وتاريخ الإبحار. تطبق الشروط والأحكام، ويجب تأكيد السعر والتوافر قبل الحجز.', text_en: 'Prices are in EGP per person by cabin type and sailing date. Terms apply; confirm price and availability before booking.' },
        ],
        pricing_details: [
          { sailing_dates: ['2026-11-03','2026-11-10'], cabin: 'Interior Cabin', first_guest_double: 37900, second_guest_double: 37900, single_cabin: 50900, third_or_fourth_guest: 25900, currency: 'EGP' },
          { sailing_dates: ['2026-11-03','2026-11-10'], cabin: 'Balcony Cabin', first_guest_double: 66900, second_guest_double: 31900, single_cabin: 93900, third_or_fourth_guest: 39900, currency: 'EGP' },
          { sailing_dates: ['2026-11-03','2026-11-10'], cabin: 'Superior Suite Khuzama', first_guest_double: 123900, second_guest_double: 54900, single_cabin: 179900, third_or_fourth_guest: 68900, currency: 'EGP' },
          { sailing_dates: ['2026-11-17','2026-11-24'], cabin: 'Interior Cabin', first_guest_double: 43900, second_guest_double: 43900, single_cabin: 58900, third_or_fourth_guest: 27900, currency: 'EGP' },
          { sailing_dates: ['2026-11-17','2026-11-24'], cabin: 'Balcony Cabin', first_guest_double: 66900, second_guest_double: 31900, single_cabin: 93900, third_or_fourth_guest: 39900, currency: 'EGP' },
          { sailing_dates: ['2026-11-17','2026-11-24'], cabin: 'Superior Suite Khuzama', first_guest_double: 123900, second_guest_double: 54900, single_cabin: 179900, third_or_fourth_guest: 68900, currency: 'EGP' },
          { sailing_dates: ['2026-12-01','2026-12-08','2026-12-15','2026-12-22'], cabin: 'Interior Cabin', first_guest_double: 35900, second_guest_double: 35900, single_cabin: 47900, third_or_fourth_guest: 28900, currency: 'EGP' },
          { sailing_dates: ['2026-12-01','2026-12-08','2026-12-15','2026-12-22'], cabin: 'Balcony Cabin', first_guest_double: 62500, second_guest_double: 29900, single_cabin: 87900, third_or_fourth_guest: 37900, currency: 'EGP' },
          { sailing_dates: ['2026-12-01','2026-12-08','2026-12-15','2026-12-22'], cabin: 'Superior Suite Khuzama', first_guest_double: 120900, second_guest_double: 52900, single_cabin: 174500, third_or_fourth_guest: 64800, currency: 'EGP' },
          { sailing_dates: ['2026-12-29','2027-03-09'], cabin: 'Interior Cabin', first_guest_double: 49900, second_guest_double: 49900, single_cabin: 67900, third_or_fourth_guest: 31900, currency: 'EGP' },
          { sailing_dates: ['2026-12-29','2027-03-09'], cabin: 'Balcony Cabin', first_guest_double: 75850, second_guest_double: 35900, single_cabin: 107200, third_or_fourth_guest: 44850, currency: 'EGP' },
          { sailing_dates: ['2026-12-29','2027-03-09'], cabin: 'Superior Suite Khuzama', first_guest_double: 139500, second_guest_double: 60900, single_cabin: 202900, third_or_fourth_guest: 76500, currency: 'EGP' },
          { sailing_dates: ['2027-01-05','2027-01-12','2027-01-19','2027-01-26'], cabin: 'Interior Cabin', first_guest_double: 43900, second_guest_double: 43900, single_cabin: 58900, third_or_fourth_guest: 27900, currency: 'EGP' },
          { sailing_dates: ['2027-01-05','2027-01-12','2027-01-19','2027-01-26'], cabin: 'Balcony Cabin', first_guest_double: 66900, second_guest_double: 31900, single_cabin: 93900, third_or_fourth_guest: 39900, currency: 'EGP' },
          { sailing_dates: ['2027-01-05','2027-01-12','2027-01-19','2027-01-26'], cabin: 'Superior Suite Khuzama', first_guest_double: 123900, second_guest_double: 54900, single_cabin: 179900, third_or_fourth_guest: 68900, currency: 'EGP' },
        ],
        source_document_url: '/uploads/program-documents/travel-away-aroya-cruise.pdf', source_document_name: 'Travel Away AROYA Cruise — 4 pages', currency: 'EGP', is_featured: true, is_visible: true,
      },
    ];
    const jsonbFields = ['gallery', 'itinerary', 'route_stops', 'program_notes', 'included_items', 'excluded_items', 'pricing_details'];
    for (const program of programs) {
      if (!known.has(program.slug) && !known.has(program.title_en)) {
        const row = { ...program, created_at: new Date(), updated_at: new Date() };
        for (const field of jsonbFields) {
          if (row[field] !== undefined && row[field] !== null) row[field] = JSON.stringify(row[field]);
        }
        await queryInterface.bulkInsert('tour_programs', [row], { transaction });
      }
    }
  },
};
