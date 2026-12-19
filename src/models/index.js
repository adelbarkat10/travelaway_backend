const sequelize = require('../config/database');

const Destination = require('./Destination');
const Hotel = require('./Hotel');
const RoomType = require('./RoomType');
const RoomPricing = require('./RoomPricing');
const RoomImage = require('./RoomImage');
const HotelImage = require('./HotelImage');
const HotelAmenity = require('./HotelAmenity');
const Package = require('./Package');
const Booking = require('./Booking');
const Admin = require('./Admin');
const Settings = require('./Settings');
const Activity = require('./Activity');
const ActivityImage = require('./ActivityImage');
const ActivityPricing = require('./ActivityPricing');
const ActivityBooking = require('./ActivityBooking');
const ActivityType = require('./ActivityType');
const ActivityPricePeriod = require('./ActivityPricePeriod');
const ActivityChildPriceRule = require('./ActivityChildPriceRule');
const TourProgram = require('./TourProgram');

Destination.hasMany(Hotel, { foreignKey: 'destination_id', onDelete: 'CASCADE' });
Hotel.belongsTo(Destination, { foreignKey: 'destination_id' });

Hotel.hasMany(RoomType, { foreignKey: 'hotel_id', onDelete: 'CASCADE' });
RoomType.belongsTo(Hotel, { foreignKey: 'hotel_id' });

RoomType.hasMany(RoomPricing, { foreignKey: 'room_type_id', onDelete: 'CASCADE' });
RoomPricing.belongsTo(RoomType, { foreignKey: 'room_type_id' });

RoomType.hasMany(RoomImage, { foreignKey: 'room_type_id', onDelete: 'CASCADE' });
RoomImage.belongsTo(RoomType, { foreignKey: 'room_type_id' });

Hotel.hasMany(HotelImage, { foreignKey: 'hotel_id', onDelete: 'CASCADE' });
HotelImage.belongsTo(Hotel, { foreignKey: 'hotel_id' });

Hotel.hasMany(HotelAmenity, { foreignKey: 'hotel_id', onDelete: 'CASCADE' });
HotelAmenity.belongsTo(Hotel, { foreignKey: 'hotel_id' });

Hotel.hasMany(Package, { foreignKey: 'hotel_id', onDelete: 'CASCADE' });
Package.belongsTo(Hotel, { foreignKey: 'hotel_id' });

Hotel.hasMany(Booking, { foreignKey: 'hotel_id' });
Booking.belongsTo(Hotel, { foreignKey: 'hotel_id' });

RoomType.hasMany(Booking, { foreignKey: 'room_type_id' });
Booking.belongsTo(RoomType, { foreignKey: 'room_type_id' });

Destination.hasMany(Activity, { foreignKey: 'destination_id', onDelete: 'CASCADE' });
Activity.belongsTo(Destination, { foreignKey: 'destination_id' });
Activity.hasMany(ActivityImage, { foreignKey: 'activity_id', onDelete: 'CASCADE' });
ActivityImage.belongsTo(Activity, { foreignKey: 'activity_id' });
Activity.hasMany(ActivityPricing, { foreignKey: 'activity_id', onDelete: 'CASCADE' });
ActivityPricing.belongsTo(Activity, { foreignKey: 'activity_id' });
Activity.hasMany(ActivityBooking, { foreignKey: 'activity_id' });
ActivityBooking.belongsTo(Activity, { foreignKey: 'activity_id' });
ActivityType.hasMany(Activity, { foreignKey: 'activity_type_id', onDelete: 'RESTRICT' });
Activity.belongsTo(ActivityType, { foreignKey: 'activity_type_id' });
Activity.hasMany(ActivityPricePeriod, { foreignKey: 'activity_id', onDelete: 'CASCADE' });
ActivityPricePeriod.belongsTo(Activity, { foreignKey: 'activity_id' });
Activity.hasMany(ActivityChildPriceRule, { foreignKey: 'activity_id', onDelete: 'CASCADE' });
ActivityChildPriceRule.belongsTo(Activity, { foreignKey: 'activity_id' });

module.exports = {
  sequelize,
  Destination,
  Hotel,
  RoomType,
  RoomPricing,
  RoomImage,
  HotelImage,
  HotelAmenity,
  Package,
  Booking,
  Admin,
  Settings,
  Activity,
  ActivityImage,
  ActivityPricing,
  ActivityBooking,
  ActivityType,
  ActivityPricePeriod,
  ActivityChildPriceRule,
  TourProgram,
};
