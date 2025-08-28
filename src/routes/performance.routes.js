const router = require('express').Router();
const ctrl = require('../controllers/performance.controller');
const { authenticate, authorizeRoles } = require('../middlewares/auth.middleware');

router.use(authenticate);

// create or update performance
router.post('/', authorizeRoles('admin','manager'), ctrl.upsert);

// get specific
router.get('/:employeeId', authorizeRoles('admin','manager','viewer'), ctrl.get);

// get pdf download
router.get('/:employeeId/:year/:month/pdf', authorizeRoles('admin','manager','viewer'), ctrl.downloadPdf);

// list for month
router.get('/', authorizeRoles('admin','manager','viewer'), ctrl.listByMonth);

module.exports = router;
