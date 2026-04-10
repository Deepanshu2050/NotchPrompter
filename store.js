const Store = require('electron-store');

const schema = {
  script: {
    type: 'object',
    properties: {
      content: { type: 'string', default: '' },
      lastUpdated: { type: 'string', format: 'date-time' }
    },
    default: { content: '', lastUpdated: new Date().toISOString() }
  },
  settings: {
    type: 'object',
    properties: {
      speed: { type: 'number', minimum: 1, maximum: 10, default: 4 },
      fontSize: { type: 'number', minimum: 14, maximum: 28, default: 16 },
      textColor: { type: 'string', default: '#FFFFFF' },
      bgColor: { type: 'string', default: '#000000' },
      mirrorMode: { type: 'boolean', default: false },
      notchMode: { type: 'boolean', default: true }
    },
    default: {
      speed: 4,
      fontSize: 16,
      textColor: '#FFFFFF',
      bgColor: '#000000',
      mirrorMode: false,
      notchMode: true
    }
  }
};

const store = new Store({ schema });

module.exports = store;
