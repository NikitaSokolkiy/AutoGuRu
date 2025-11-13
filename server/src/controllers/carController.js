import { Car, VehicleCatalog, CarRepair, Issue } from '../models/index.js';
import { createError } from '../middlewares/errorHandler.js';

const ISSUE_CATEGORIES = new Set([
  'engine',
  'transmission',
  'suspension',
  'brakes',
  'electrical',
  'cooling',
  'body',
  'interior',
  'other',
]);

const normalizeCategory = (category = '') => {
  const normalized = category.trim().toLowerCase();
  return ISSUE_CATEGORIES.has(normalized) ? normalized : 'other';
};

const findVehicleModel = async (vehicleModelId) => {
  const numericId = Number(vehicleModelId);
  if (Number.isNaN(numericId) || numericId <= 0) {
    throw createError.badRequest('Выберите существующую модель автомобиля из каталога');
  }

  const catalogEntry = await VehicleCatalog.findByPk(numericId);
  if (!catalogEntry) {
    throw createError.badRequest('Выберите существующую модель автомобиля из каталога');
  }
  return catalogEntry;
};

export const getMyCars = async (req, res, next) => {
  try {
    const cars = await Car.findAll({
      where: { user_id: req.user.id },
      include: [
        {
          association: 'catalogEntry',
          attributes: ['id', 'brand', 'model', 'generation', 'body_type', 'start_year', 'end_year'],
        },
        {
          association: 'repairs',
          order: [['repair_date', 'DESC']],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    res.json({ success: true, data: cars });
  } catch (error) {
    next(error);
  }
};

export const createCar = async (req, res, next) => {
  try {
    const {
      year,
      vin,
      engine,
      transmission,
      fuel_type,
      mileage,
      vehicleModelId,
    } = req.body;

    const catalogEntry = await findVehicleModel(vehicleModelId);

    const numericYear = Number(year);
    if (!Number.isInteger(numericYear)) {
      throw createError.badRequest('Укажите корректный год выпуска');
    }

    if (catalogEntry.start_year && numericYear < catalogEntry.start_year) {
      throw createError.badRequest(`Год выпуска не может быть меньше ${catalogEntry.start_year}`);
    }

    const currentYear = new Date().getFullYear();
    const maxYear = catalogEntry.end_year || currentYear;
    if (numericYear > maxYear) {
      throw createError.badRequest(`Год выпуска не может быть больше ${maxYear}`);
    }

    const sanitizedVin = typeof vin === 'string' ? vin.trim() : '';
    if (sanitizedVin && sanitizedVin.length !== 17) {
      throw createError.badRequest('VIN должен быть 17 символов');
    }
    const normalizedVin = sanitizedVin || null;

    const normalizedEngine = typeof engine === 'string' ? engine.trim() : '';
    if (normalizedEngine && catalogEntry.engine_types?.length && !catalogEntry.engine_types.includes(normalizedEngine)) {
      throw createError.badRequest('Выберите тип двигателя из списка для выбранной модели');
    }

    const normalizedTransmission = typeof transmission === 'string' ? transmission.trim() : '';
    if (normalizedTransmission && catalogEntry.transmission_types?.length && !catalogEntry.transmission_types.includes(normalizedTransmission)) {
      throw createError.badRequest('Выберите тип трансмиссии из списка для выбранной модели');
    }

    const normalizedFuel = typeof fuel_type === 'string' ? fuel_type.trim() : '';

    let normalizedMileage = null;
    if (mileage !== undefined && mileage !== null && mileage !== '') {
      const parsedMileage = Number(mileage);
      if (Number.isNaN(parsedMileage) || parsedMileage < 0) {
        throw createError.badRequest('Укажите корректный пробег');
      }
      normalizedMileage = parsedMileage;
    }

    const car = await Car.create({
      user_id: req.user.id,
      vehicle_model_id: catalogEntry.id,
      brand: catalogEntry.brand,
      model: catalogEntry.model,
      year: numericYear,
      vin: normalizedVin,
      engine: normalizedEngine || null,
      transmission: normalizedTransmission || null,
      fuel_type: normalizedFuel || null,
      ...(normalizedMileage !== null ? { mileage: normalizedMileage } : {}),
    });

    res.status(201).json({ success: true, data: car });
  } catch (error) {
    next(error);
  }
};

export const addCarRepair = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      title,
      issue_category,
      issue_description,
      solution_description,
      repair_cost,
      repair_date,
      mileage_at_repair,
    } = req.body;

    const sanitizedTitle = typeof title === 'string' ? title.trim() : '';
    const sanitizedIssueDescription = typeof issue_description === 'string' ? issue_description.trim() : '';
    const sanitizedSolutionDescription = typeof solution_description === 'string' ? solution_description.trim() : '';

    const normalizedRepairCost = repair_cost !== undefined && repair_cost !== null && repair_cost !== ''
      ? Number(repair_cost)
      : null;
    if (normalizedRepairCost !== null && (Number.isNaN(normalizedRepairCost) || normalizedRepairCost < 0)) {
      throw createError.badRequest('Укажите корректную стоимость ремонта');
    }

    const normalizedMileageAtRepair = mileage_at_repair !== undefined && mileage_at_repair !== null && mileage_at_repair !== ''
      ? Number(mileage_at_repair)
      : null;
    if (normalizedMileageAtRepair !== null && (Number.isNaN(normalizedMileageAtRepair) || normalizedMileageAtRepair < 0)) {
      throw createError.badRequest('Укажите корректный пробег на момент ремонта');
    }

    let normalizedRepairDate = null;
    if (typeof repair_date === 'string' && repair_date.trim().length > 0) {
      const trimmedDate = repair_date.trim();
      if (Number.isNaN(Date.parse(trimmedDate))) {
        throw createError.badRequest('Укажите корректную дату ремонта');
      }
      normalizedRepairDate = trimmedDate;
    }

    const car = await Car.findOne({
      where: { id, user_id: req.user.id },
      include: [{ association: 'catalogEntry' }],
    });

    if (!car) {
      throw createError.notFound('Автомобиль не найден или принадлежит другому пользователю');
    }

    const normalizedCategory = normalizeCategory(issue_category);

    const repair = await CarRepair.create({
      car_id: car.id,
      user_id: req.user.id,
      title: sanitizedTitle,
      issue_category: normalizedCategory,
      issue_description: sanitizedIssueDescription,
      solution_description: sanitizedSolutionDescription || null,
      repair_cost: normalizedRepairCost,
      repair_date: normalizedRepairDate,
      mileage_at_repair: normalizedMileageAtRepair,
    });

    if (
      normalizedMileageAtRepair !== null
      && (!car.mileage || normalizedMileageAtRepair > car.mileage)
    ) {
      await car.update({ mileage: normalizedMileageAtRepair });
    }

    if (car.catalogEntry) {
      const resolvedAt = normalizedRepairDate
        ? new Date(`${normalizedRepairDate}T00:00:00Z`)
        : new Date();

      await Issue.create({
        post_id: null,
        brand: car.catalogEntry.brand || car.brand,
        model: car.catalogEntry.model || car.model,
        year: car.year,
        node: normalizedCategory,
        symptoms: sanitizedIssueDescription,
        mileage_at_issue: normalizedMileageAtRepair,
        solution_description: sanitizedSolutionDescription || null,
        solution_cost: normalizedRepairCost,
        probability: 0.5,
        confirmed: true,
        source: 'user',
        resolved_at: resolvedAt,
      });
    }

    res.status(201).json({ success: true, data: repair });
  } catch (error) {
    next(error);
  }
};

export const getCarRepairs = async (req, res, next) => {
  try {
    const { id } = req.params;

    const car = await Car.findOne({
      where: { id, user_id: req.user.id },
    });

    if (!car) {
      throw createError.notFound('Автомобиль не найден или принадлежит другому пользователю');
    }

    const repairs = await CarRepair.findAll({
      where: { car_id: id },
      order: [['repair_date', 'DESC']],
    });

    res.json({ success: true, data: repairs });
  } catch (error) {
    next(error);
  }
};

export const deleteCar = async (req, res, next) => {
  try {
    const { id } = req.params;

    const car = await Car.findOne({
      where: { id, user_id: req.user.id },
    });

    if (!car) {
      throw createError.notFound('Автомобиль не найден или принадлежит другому пользователю');
    }

    await car.destroy();

    res.json({
      success: true,
      message: 'Автомобиль удалён',
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getMyCars,
  createCar,
  addCarRepair,
  getCarRepairs,
  deleteCar,
};


