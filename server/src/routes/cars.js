import express from 'express';
import { authenticate } from '../middlewares/auth.js';
import { validateId, validateCreateCar, validateCreateCarRepair } from '../middlewares/validator.js';
import {
  getMyCars,
  createCar,
  addCarRepair,
  getCarRepairs,
  deleteCar,
} from '../controllers/carController.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getMyCars);
router.post('/', validateCreateCar, createCar);
router.get('/:id/repairs', validateId, getCarRepairs);
router.post('/:id/repairs', validateId, validateCreateCarRepair, addCarRepair);
router.delete('/:id', validateId, deleteCar);

export default router;

