const express = require('express');
const { createOrder, verifyPayment, activateDemoPremium } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.use(protect);
router.post('/create-order',   createOrder);
router.post('/verify',         verifyPayment);
router.post('/demo-activate',  activateDemoPremium);

module.exports = router;
