import express from 'express';
import {
  getBrands,
  getModelsByBrand,
  getBreakdownStats,
} from '../controllers/vehicleCatalogController.js';

const router = express.Router();

router.get('/brands', getBrands);
router.get('/brands/:brand/models', getModelsByBrand);
router.get('/breakdowns', getBreakdownStats);

export default router;


