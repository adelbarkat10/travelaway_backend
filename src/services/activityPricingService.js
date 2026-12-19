const { Op } = require('sequelize');
const { ActivityPricePeriod, ActivityChildPriceRule } = require('../models');
const ApiError = require('../utils/ApiError');

const weekdayFor = (date) => new Date(`${date}T12:00:00Z`).getUTCDay();
const priceForDate = async (activity, date) => {
  if (!date || !(activity.operating_days || []).map(Number).includes(weekdayFor(date))) throw new ApiError(400, 'النشاط غير متاح في يوم التشغيل المحدد');
  const special = await ActivityPricePeriod.findOne({ where: { activity_id: activity.id, valid_from: { [Op.lte]: date }, valid_to: { [Op.gte]: date } }, order: [['valid_from', 'DESC']] });
  return Number(special ? special.adult_price : activity.adult_price);
};
const calculateActivityTotal = async (activity, date, adults, childAges = []) => {
  const adultPrice = await priceForDate(activity, date);
  const rules = await ActivityChildPriceRule.findAll({ where: { activity_id: activity.id }, order: [['age_from', 'ASC']] });
  // A child without a matching rule is charged at the adult price.
  const childrenTotal = childAges.reduce((sum, age) => sum + Number(rules.find((item) => Number(age) >= Number(item.age_from) && Number(age) <= Number(item.age_to))?.price ?? adultPrice), 0);
  return { adultPrice, childrenTotal, total: Number(adults) * adultPrice + childrenTotal };
};
module.exports = { weekdayFor, priceForDate, calculateActivityTotal };
