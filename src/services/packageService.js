const { Hotel, Package } = require('../models');
const ApiError = require('../utils/ApiError');

const getPackagesByHotel = async (hotelId) => {
  return Package.findAll({ where: { hotel_id: hotelId } });
};

const createPackage = async (hotelId, data) => {
  const hotel = await Hotel.findByPk(hotelId);
  if (!hotel) {
    throw new ApiError(404, 'الفندق غير موجود');
  }
  return Package.create({ ...data, hotel_id: hotelId });
};

const updatePackage = async (packageId, data) => {
  const pkg = await Package.findByPk(packageId);
  if (!pkg) {
    throw new ApiError(404, 'الباكدج غير موجود');
  }
  return pkg.update(data);
};

const deletePackage = async (packageId) => {
  const pkg = await Package.findByPk(packageId);
  if (!pkg) {
    throw new ApiError(404, 'الباكدج غير موجود');
  }
  await pkg.destroy();
};

module.exports = {
  getPackagesByHotel,
  createPackage,
  updatePackage,
  deletePackage,
};
