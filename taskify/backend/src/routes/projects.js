const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { authenticate } = require('../middleware/auth');
const projectController = require('../controllers/projects');

router.use(authenticate);

router.get('/', projectController.getAll);
router.post('/', [
  body('name').trim().notEmpty().withMessage('Tên project không được để trống')
], projectController.create);
router.put('/:id', [
  body('name').trim().notEmpty().withMessage('Tên project không được để trống')
], projectController.update);
router.delete('/:id', projectController.remove);

module.exports = router;
