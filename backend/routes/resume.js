const express = require('express');
const { getResume, saveResume, trackDownload } = require('../controllers/resumeController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.use(protect);
router.route('/').get(getResume).put(saveResume);
router.post('/download', trackDownload);

module.exports = router;
