const router = require('express').Router();
const ctrl = require('../controllers/transactionController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', ctrl.getAll);
router.get('/summary', ctrl.getSummary);
router.get('/monthly-trend', ctrl.getMonthlyTrend);
router.get('/category-breakdown', ctrl.getCategoryBreakdown);
router.get('/:id', ctrl.getOne);
router.post('/', ctrl.create);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
