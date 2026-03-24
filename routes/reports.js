const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { isAuthenticated } = require('../middleware/authMiddleware');

router.get('/', isAuthenticated, reportController.getReports);
router.get('/export-csv', isAuthenticated, reportController.exportCSV);

module.exports = router;
