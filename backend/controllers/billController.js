const Bill = require('../models/billModel');

// Store bill
const storeBill = async (req, res) => {
  try {
    const { mobileNumber, billNumber, amount } = req.body;
    
    // Basic validation
    if (!mobileNumber || !billNumber || !amount) {
      return res.status(400).json({ 
        error: 'All fields are required',
        required: ['mobileNumber', 'billNumber', 'amount']
      });
    }

    if (!/^\d{10}$/.test(mobileNumber)) {
      return res.status(400).json({ error: 'Mobile number must be 10 digits' });
    }

    if (!/^[bB]/i.test(billNumber)) {
      return res.status(400).json({ error: 'Bill number must start with "B"' });
    }

    if (amount < 999) {
      return res.status(400).json({ error: 'Amount must be at least 999' });
    }

    // Check if bill already exists
    const existingBill = await Bill.findOne({ 
      billNumber: billNumber.toUpperCase() 
    });
    
    if (existingBill) {
      return res.status(400).json({ error: 'Bill number already exists' });
    }

    // Save bill
    const newBill = new Bill({
      mobileNumber,
      billNumber: billNumber.toUpperCase(),
      amount: parseFloat(amount)
    });

    await newBill.save();
    
    res.status(201).json({
      message: 'Bill stored successfully',
      billId: newBill._id,
      bill: newBill
    });
  } catch (error) {
    console.error('Error storing bill:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: Object.values(error.errors).map(err => err.message)
      });
    }
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Bill number already exists' });
    }
    
    res.status(500).json({ error: 'Server error while storing bill' });
  }
};

// Update prize
const updatePrize = async (req, res) => {
  try {
    const { billNumber, prizeWon } = req.body;

    if (!billNumber || prizeWon === undefined) {
      return res.status(400).json({ 
        error: 'Bill number and prize amount are required' 
      });
    }

    if (prizeWon < 0) {
      return res.status(400).json({ error: 'Prize amount cannot be negative' });
    }

    const bill = await Bill.findOneAndUpdate(
      { billNumber: billNumber.toUpperCase() },
      { prizeWon: parseFloat(prizeWon) },
      { new: true }
    );

    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }

    res.json({ 
      message: 'Prize updated successfully', 
      bill 
    });
  } catch (error) {
    console.error('Error updating prize:', error);
    res.status(500).json({ error: 'Server error while updating prize' });
  }
};

// Get all bills
const getAllBills = async (req, res) => {
  try {
    const { page = 1, limit = 10, sortBy = 'date', sortOrder = 'desc' } = req.query;
    
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { [sortBy]: sortOrder === 'desc' ? -1 : 1 }
    };

    const bills = await Bill.find()
      .sort(options.sort)
      .limit(options.limit * 1)
      .skip((options.page - 1) * options.limit);

    const total = await Bill.countDocuments();

    res.json({
      bills,
      totalBills: total,
      totalPages: Math.ceil(total / options.limit),
      currentPage: options.page
    });
  } catch (error) {
    console.error('Error fetching bills:', error);
    res.status(500).json({ error: 'Server error while fetching bills' });
  }
};

// Get bill by bill number
const getBillByNumber = async (req, res) => {
  try {
    const { billNumber } = req.params;
    
    if (!billNumber) {
      return res.status(400).json({ error: 'Bill number is required' });
    }

    const bill = await Bill.findOne({ 
      billNumber: billNumber.toUpperCase() 
    });

    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }

    res.json({ bill });
  } catch (error) {
    console.error('Error fetching bill:', error);
    res.status(500).json({ error: 'Server error while fetching bill' });
  }
};

// Delete bill
const deleteBill = async (req, res) => {
  try {
    const { billNumber } = req.params;
    
    if (!billNumber) {
      return res.status(400).json({ error: 'Bill number is required' });
    }

    const bill = await Bill.findOneAndDelete({ 
      billNumber: billNumber.toUpperCase() 
    });

    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }

    res.json({ 
      message: 'Bill deleted successfully',
      deletedBill: bill
    });
  } catch (error) {
    console.error('Error deleting bill:', error);
    res.status(500).json({ error: 'Server error while deleting bill' });
  }
};

module.exports = {
  storeBill,
  updatePrize,
  getAllBills,
  getBillByNumber,
  deleteBill
};