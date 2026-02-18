const mongoose = require('mongoose');

const statsSchema = new mongoose.Schema({
  internationalCongress: { 
    type: Number, 
    default: 11 
  },
  symposium: { 
    type: Number, 
    default: 24 
  },
  satisfiedCompanies: { 
    type: Number, 
    default: 28 
  }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('Stats', statsSchema);
