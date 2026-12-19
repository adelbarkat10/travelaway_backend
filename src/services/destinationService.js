const { Destination, Hotel } = require('../models');
const ApiError = require('../utils/ApiError');
const uploadToCloudinary = require('../utils/uploadToCloudinary');

const getAllDestinations = async () => {
  
  const destinations = await Destination.findAll({
    include: [
      {
        model: Hotel,
        attributes: [],
        where: { is_visible: true },
        required: false,
      },
    ],
    attributes: {
      include: [
        [
          Destination.sequelize.fn('COUNT', Destination.sequelize.col('Hotels.id')),
          'hotels_count',
        ],
      ],
    },
    group: ['Destination.id'],
  });

  return destinations;
};

const getDestinationById = async (id) => {
  const destination = await Destination.findByPk(id);
  if (!destination) {
    throw new ApiError(404, 'الوجهة غير موجودة');
  }
  return destination;
};

const createDestination = async (data) => {
  const name = String(data.name || data.name_ar || data.name_en || '').trim();
  return Destination.create({ ...data, name });
};

const updateDestination = async (id, data) => {
  const destination = await Destination.findByPk(id);
  if (!destination) {
    throw new ApiError(404, 'الوجهة غير موجودة');
  }
  return destination.update(data);
};

const deleteDestination = async (id) => {
  const destination = await Destination.findByPk(id);
  if (!destination) {
    throw new ApiError(404, 'الوجهة غير موجودة');
  }
  await destination.destroy();
};

const setDestinationImage = async (id, file) => {
  const destination = await Destination.findByPk(id);

  if (!destination) {
    throw new ApiError(404, 'الوجهة غير موجودة');
  }

  if (!file) {
    throw new ApiError(400, 'لازم ترفع صورة');
  }

  const result = await uploadToCloudinary(file, 'travelaway/destinations');

  return destination.update({
    image_url: result.secure_url,
  });
};

module.exports = {
  getAllDestinations,
  getDestinationById,
  createDestination,
  updateDestination,
  deleteDestination,
  setDestinationImage,
};
