const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { authenticate } = require('../middleware/auth');
const taskController = require('../controllers/tasks');

router.use(authenticate);

router.get('/', taskController.getAll);
router.get('/:id', taskController.getOne);
router.post('/', [
  body('title').trim().notEmpty().withMessage('Tiêu đề không được để trống'),
  body('deadline').optional({ nullable: true }).custom((val) => {
    if (val && isNaN(Date.parse(val))) throw new Error('Deadline không hợp lệ');
    return true;
  })
], taskController.create);
router.put('/:id', [
  body('title').optional().trim().notEmpty().withMessage('Tiêu đề không được để trống'),
  body('deadline').optional({ nullable: true }).custom((val) => {
    if (val && isNaN(Date.parse(val))) throw new Error('Deadline không hợp lệ');
    return true;
  })
], taskController.update);
router.delete('/:id', taskController.remove);
router.patch('/:id/status', [
  body('status').isIn(['TODO', 'IN_PROGRESS', 'DONE']).withMessage('Status không hợp lệ')
], taskController.updateStatus);

module.exports = router;
