const router = require('express').Router();
const ctrl = require('../controllers/employee.controller');
const { authenticate, authorizeRoles } = require('../middlewares/auth.middleware');

router.use(authenticate);
router.post('/', authorizeRoles('admin','manager'), ctrl.create);
router.get('/', authorizeRoles('admin','manager','viewer'), ctrl.list);
router.get('/:id', authorizeRoles('admin','manager','viewer'), ctrl.get);
router.put('/:id', authorizeRoles('admin','manager'), ctrl.update);
router.delete('/:id', authorizeRoles('admin'), ctrl.remove);

module.exports = router;
