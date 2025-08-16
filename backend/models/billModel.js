const mongoose = require('mongoose');

// Bill Schema
const billSchema = new mongoose.Schema({
  mobileNumber: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        return /^\d{10}$/.test(v);
      },
      message: 'Mobile number must be 10 digits'
    }
  },
  billNumber: { 
    type: String, 
    unique: true,
    required: true,
    validate: {
      validator: function(v) {
        return /^[bB]/i.test(v);
      },
      message: 'Bill number must start with "B"'
    }
  },
  amount: {
    type: Number,
    required: true,
    min: [999, 'Amount must be at least 999']
  },
  prizeWon: { 
    type: Number, 
    default: 0 
  },
  date: { 
    type: Date, 
    default: Date.now 
  }
});

// Pre-save middleware to ensure billNumber is uppercase
billSchema.pre('save', function(next) {
  if (this.billNumber) {
    this.billNumber = this.billNumber.toUpperCase();
  }
  next();
});

const Bill = mongoose.model('Bill', billSchema);

module.exports = Bill;