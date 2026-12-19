const { Settings } = require('../models');

const getSettings = async () => {
  const [settings] = await Settings.findOrCreate({
    where: { id: 1 },
    defaults: {},
  });
  return settings;
};

const updateSettings = async (data) => {
  const settings = await getSettings();
  
  delete data.id;
  return settings.update(data);
};

module.exports = { getSettings, updateSettings };
