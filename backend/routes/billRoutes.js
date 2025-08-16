const express = require('express');
const router = express.Router();
const billController = require('../controllers/billController');

// Store bill
router.post('/store-bill', billController.storeBill);

// Update prize
router.post('/update-prize', billController.updatePrize);

// Get all bills
router.get('/bills', billController.getAllBills);

// Get bill by bill number
router.get('/bill/:billNumber', billController.getBillByNumber);

// Delete bill (optional)
router.delete('/bill/:billNumber', billController.deleteBill);

module.exports = router;