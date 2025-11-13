import api from './axios.js';

export const fetchGarage = async () => {
  const { data } = await api.get('/cars');
  return data.data;
};

export const createCar = async (payload) => {
  const { data } = await api.post('/cars', payload);
  return data.data;
};

export const fetchCarRepairs = async (carId) => {
  const { data } = await api.get(`/cars/${carId}/repairs`);
  return data.data;
};

export const createCarRepair = async (carId, payload) => {
  const { data } = await api.post(`/cars/${carId}/repairs`, payload);
  return data.data;
};

export const deleteCar = async (carId) => {
  await api.delete(`/cars/${carId}`);
};

export const fetchBrands = async () => {
  const { data } = await api.get('/vehicles/brands');
  return data.data;
};

export const fetchModelsByBrand = async (brand, year) => {
  const { data } = await api.get(`/vehicles/brands/${encodeURIComponent(brand)}/models`, {
    params: year ? { year } : undefined,
  });
  return data.data;
};

export const fetchBreakdownStats = async ({ vehicleModelId, brand, model, year }) => {
  const params = {};
  if (vehicleModelId) {
    params.vehicleModelId = vehicleModelId;
  } else {
    if (!brand || !model) {
      throw new Error('brand и model обязательны, если не указан vehicleModelId');
    }
    params.brand = brand;
    params.model = model;
  }

  if (year) {
    params.year = year;
  }

  const { data } = await api.get('/vehicles/breakdowns', {
    params,
  });
  return data.data;
};


