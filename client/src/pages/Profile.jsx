import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import {
  fetchGarage,
  createCar,
  createCarRepair,
  fetchBrands,
  fetchModelsByBrand,
  fetchBreakdownStats,
  deleteCar,
} from '../api/cars.js';
import {
  UserCircleIcon,
  EnvelopeIcon,
  ShieldCheckIcon,
  WrenchScrewdriverIcon,
  ChartBarIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';

const ISSUE_OPTIONS = [
  { value: 'engine', label: 'Двигатель' },
  { value: 'transmission', label: 'Трансмиссия' },
  { value: 'suspension', label: 'Подвеска' },
  { value: 'brakes', label: 'Тормозная система' },
  { value: 'electrical', label: 'Электрика' },
  { value: 'cooling', label: 'Система охлаждения' },
  { value: 'body', label: 'Кузов' },
  { value: 'interior', label: 'Салон' },
  { value: 'other', label: 'Другое' },
];

const initialCarForm = {
  brand: '',
  model: '',
  vehicleModelId: '',
  year: '',
  mileage: '',
  engine: '',
  transmission: '',
  fuel_type: '',
  vin: '',
};

const initialRepairForm = {
  title: '',
  issue_category: 'engine',
  issue_description: '',
  solution_description: '',
  repair_cost: '',
  repair_date: '',
  mileage_at_repair: '',
};

export default function Profile() {
  const { user } = useAuth();
  const [isLoadingGarage, setIsLoadingGarage] = useState(true);
  const [garage, setGarage] = useState([]);
  const [brands, setBrands] = useState([]);
  const [models, setModels] = useState([]);
  const [newCar, setNewCar] = useState(initialCarForm);
  const [breakdownStats, setBreakdownStats] = useState(null);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [repairForms, setRepairForms] = useState({});
  const [expandedCar, setExpandedCar] = useState(null);
  const [deletingCarId, setDeletingCarId] = useState(null);
  const selectedModel = useMemo(() => {
    if (!newCar.vehicleModelId) {
      return undefined;
    }
    return models.find((item) => item.id === Number(newCar.vehicleModelId));
  }, [models, newCar.vehicleModelId]);

  const availableYears = useMemo(() => {
    if (!selectedModel) {
      return [];
    }
    const currentYear = new Date().getFullYear();
    const start = selectedModel.start_year || currentYear;
    const end = selectedModel.end_year ?? currentYear;
    const actualStart = start;
    const actualEnd = selectedModel.end_year ? end : Math.max(currentYear, start);
    if (actualStart > actualEnd) {
      return [actualStart];
    }
    const years = [];
    for (let year = actualStart; year <= actualEnd; year += 1) {
      years.push(year);
    }
    return years.sort((a, b) => b - a);
  }, [selectedModel]);

  const engineOptions = selectedModel?.engine_types || [];
  const transmissionOptions = selectedModel?.transmission_types || [];

  useEffect(() => {
    if (!user) return;

    const loadData = async () => {
      try {
        const [garageData, brandList] = await Promise.all([
          fetchGarage(),
          fetchBrands(),
        ]);
        setGarage(garageData || []);
        setBrands(brandList || []);
      } catch (error) {
        console.error('Ошибка загрузки гаража', error);
        toast.error('Не удалось загрузить данные гаража');
      } finally {
        setIsLoadingGarage(false);
      }
    };

    loadData();
  }, [user]);

  useEffect(() => {
    if (!newCar.brand) {
      setModels([]);
      return;
    }

    const loadModels = async () => {
      try {
        const list = await fetchModelsByBrand(newCar.brand);
        setModels(list || []);
      } catch (error) {
        console.error('Ошибка получения моделей', error);
        toast.error('Не удалось получить модели выбранной марки');
      }
    };

    loadModels();
  }, [newCar.brand]);

  const handleCarInputChange = (field, value) => {
    setNewCar((prev) => ({
      ...prev,
      [field]: value,
      ...(field === 'brand'
        ? {
            model: '',
            vehicleModelId: '',
            year: '',
            engine: '',
            transmission: '',
          }
        : {}),
    }));

    if (field === 'brand') {
      setBreakdownStats(null);
      setModels([]);
    }
  };

  const handleSelectModel = (vehicleModelId) => {
    const entry = models.find((item) => item.id === Number(vehicleModelId));

    setNewCar((prev) => ({
      ...prev,
      vehicleModelId,
      model: entry?.model || '',
      brand: entry?.brand || prev.brand,
      year: '',
      engine: '',
      transmission: '',
    }));

    setBreakdownStats(null);
  };

  const handleSubmitCar = async (event) => {
    event.preventDefault();

    if (!newCar.brand) {
      toast.error('Выберите марку автомобиля');
      return;
    }

    if (!newCar.vehicleModelId) {
      toast.error('Выберите модель из каталога');
      return;
    }

    if (!newCar.year) {
      toast.error('Выберите год выпуска');
      return;
    }

    const numericYear = Number(newCar.year);
    if (Number.isNaN(numericYear)) {
      toast.error('Укажите корректный год выпуска');
      return;
    }

    try {
      const payload = {
        vehicleModelId: Number(newCar.vehicleModelId),
        year: numericYear,
        mileage: newCar.mileage ? Number(newCar.mileage) : undefined,
        engine: newCar.engine || undefined,
        transmission: newCar.transmission || undefined,
        fuel_type: newCar.fuel_type || undefined,
        vin: newCar.vin || undefined,
      };

      await createCar(payload);
      toast.success('Автомобиль добавлен в гараж');
      setNewCar(initialCarForm);
      setBreakdownStats(null);
      const updatedGarage = await fetchGarage();
      setGarage(updatedGarage || []);
    } catch (error) {
      console.error('Не удалось добавить автомобиль', error);
    }
  };

  const getRepairForm = (carId) => {
    return repairForms[carId] || initialRepairForm;
  };

  const updateRepairForm = (carId, field, value) => {
    setRepairForms((prev) => ({
      ...prev,
      [carId]: {
        ...getRepairForm(carId),
        [field]: value,
      },
    }));
  };

  const handleSubmitRepair = async (event, carId) => {
    event.preventDefault();
    const form = getRepairForm(carId);

    if (!form.title || !form.issue_description) {
      toast.error('Заполните название и описание поломки');
      return;
    }

    try {
      const payload = {
        title: form.title?.trim() || '',
        issue_category: form.issue_category,
        issue_description: form.issue_description?.trim() || '',
        solution_description: form.solution_description?.trim() || undefined,
        repair_date: form.repair_date?.trim() || undefined,
        repair_cost: form.repair_cost !== '' && form.repair_cost !== null && form.repair_cost !== undefined
          ? Number(form.repair_cost)
          : undefined,
        mileage_at_repair: form.mileage_at_repair !== '' && form.mileage_at_repair !== null && form.mileage_at_repair !== undefined
          ? Number(form.mileage_at_repair)
          : undefined,
      };

      await createCarRepair(carId, payload);
      toast.success('Ремонт сохранён');
      setRepairForms((prev) => ({ ...prev, [carId]: initialRepairForm }));
      const updatedGarage = await fetchGarage();
      setGarage(updatedGarage || []);
    } catch (error) {
      console.error('Не удалось добавить ремонт', error);
      toast.error(error.response?.data?.message || 'Не удалось сохранить ремонт');
    }
  };

  const handleFetchBreakdownStats = async () => {
    if (!selectedModel) {
      toast.error('Сначала выберите модель из каталога');
      return;
    }

    setIsLoadingStats(true);
    try {
      const stats = await fetchBreakdownStats({
        brand: selectedModel.brand,
        model: selectedModel.model,
        year: newCar.year || undefined,
      });
      setBreakdownStats(stats);
    } catch (error) {
      console.error('Ошибка загрузки статистики', error);
      toast.error('Не удалось получить статистику поломок');
    } finally {
      setIsLoadingStats(false);
    }
  };

  const carsCount = garage.length;
  const totalRepairs = useMemo(() => garage.reduce((acc, car) => acc + (car.repairs?.length || 0), 0), [garage]);

  const handleDeleteCar = async (carId) => {
    const confirmed = window.confirm('Удалить автомобиль и все связанные записи?');
    if (!confirmed) {
      return;
    }

    try {
      setDeletingCarId(carId);
      await deleteCar(carId);
      toast.success('Автомобиль удалён');
      setRepairForms((prev) => {
        const updated = { ...prev };
        delete updated[carId];
        return updated;
      });
      const updatedGarage = await fetchGarage();
      setGarage(updatedGarage || []);
    } catch (error) {
      console.error('Ошибка удаления автомобиля', error);
      toast.error('Не удалось удалить автомобиль');
    } finally {
      setDeletingCarId(null);
    }
  };

  if (!user) {
    return <div>Загрузка...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Профиль пользователя</h1>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <header className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Основная информация</h2>
            <SparklesIcon className="w-6 h-6 text-primary" />
          </header>

          <dl className="grid md:grid-cols-2 gap-5">
            <div className="flex items-start gap-3">
              <UserCircleIcon className="h-6 w-6 text-gray-400 mt-1" />
              <div>
                <dt className="text-sm text-gray-500">Имя</dt>
                <dd className="font-medium text-gray-900">{user.name}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <EnvelopeIcon className="h-6 w-6 text-gray-400 mt-1" />
              <div>
                <dt className="text-sm text-gray-500">Email</dt>
                <dd className="font-medium text-gray-900">{user.email}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <ShieldCheckIcon className="h-6 w-6 text-gray-400 mt-1" />
              <div>
                <dt className="text-sm text-gray-500">Роль</dt>
                <dd>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                    user.role === 'ADMIN' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {user.role === 'ADMIN' ? 'Администратор' : 'Пользователь'}
                  </span>
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <ChartBarIcon className="h-6 w-6 text-gray-400 mt-1" />
              <div>
                <dt className="text-sm text-gray-500">Дата регистрации</dt>
                <dd className="font-medium text-gray-900">
                  {user.created_at ? new Date(user.created_at).toLocaleDateString('ru-RU') : '—'}
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="card space-y-4">
          <h2 className="text-xl font-semibold">Краткая статистика</h2>
          <div className="grid grid-cols-1 gap-3">
            <div className="p-4 rounded-lg bg-gradient-to-r from-blue-50 to-blue-100">
              <p className="text-sm text-blue-600">Мои автомобили</p>
              <p className="text-2xl font-bold text-blue-800">{carsCount}</p>
            </div>
            <div className="p-4 rounded-lg bg-gradient-to-r from-emerald-50 to-emerald-100">
              <p className="text-sm text-emerald-600">Записей о ремонтах</p>
              <p className="text-2xl font-bold text-emerald-800">{totalRepairs}</p>
            </div>
          </div>
        </div>
      </div>

      <section className="mt-8 card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Добавить автомобиль</h2>
          <button
            type="button"
            onClick={handleFetchBreakdownStats}
            className="btn btn-secondary rounded-xl"
            disabled={isLoadingStats}
          >
            {isLoadingStats ? 'Загрузка...' : 'Показать статистику поломок'}
          </button>
        </div>

        <form
          onSubmit={handleSubmitCar}
          className="rounded-2xl border border-gray-200 bg-white/95 shadow-lg shadow-gray-100/70 backdrop-blur-sm p-6 space-y-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="form-label">Марка</label>
              <div className="relative">
                <select
                  className="form-select rounded-xl appearance-none"
                  value={newCar.brand}
                  onChange={(event) => handleCarInputChange('brand', event.target.value)}
                  required
                >
                  <option value="">Выберите марку</option>
                  {brands.map((brand) => (
                    <option key={brand} value={brand}>{brand}</option>
                  ))}
                </select>
                <svg
                  className="pointer-events-none absolute inset-y-0 right-3 my-auto h-4 w-4 text-gray-400"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>

            <div>
              <label className="form-label">Модель</label>
              <div className="relative">
                <select
                  className="form-select rounded-xl appearance-none"
                  value={newCar.vehicleModelId}
                  onChange={(event) => handleSelectModel(event.target.value)}
                  required
                  disabled={!newCar.brand || models.length === 0}
                >
                  <option value="">Выберите модель</option>
                  {models.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.model}{item.generation ? ` (${item.generation})` : ''}
                    </option>
                  ))}
                </select>
                <svg
                  className="pointer-events-none absolute inset-y-0 right-3 my-auto h-4 w-4 text-gray-400"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>

            {selectedModel && (
              <div className="sm:col-span-2 rounded-xl border border-dashed border-primary/30 bg-primary/5 px-4 py-3 text-sm text-gray-600">
                <p>
                  Кузов: {selectedModel.body_type || '—'} · Привод: {selectedModel.drivetrain || '—'} · Выпуск: {selectedModel.start_year || '—'} – {selectedModel.end_year ?? 'н.в.'}
                </p>
              </div>
            )}

            <div>
              <label className="form-label">Год выпуска</label>
              <div className="relative">
                <select
                  className="form-select rounded-xl appearance-none"
                  value={newCar.year}
                  onChange={(event) => handleCarInputChange('year', event.target.value)}
                  required
                  disabled={!selectedModel}
                >
                  <option value="">Выберите год</option>
                  {availableYears.map((yearOption) => (
                    <option key={yearOption} value={yearOption}>
                      {yearOption}
                    </option>
                  ))}
                </select>
                <svg
                  className="pointer-events-none absolute inset-y-0 right-3 my-auto h-4 w-4 text-gray-400"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>

            <div>
              <label className="form-label">Пробег</label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  className="form-input rounded-xl pr-16 focus:border-primary focus:ring-primary/50"
                  value={newCar.mileage}
                  onChange={(event) => handleCarInputChange('mileage', event.target.value)}
                  placeholder="0"
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-semibold text-gray-400">км</span>
              </div>
            </div>

            <div>
              <label className="form-label">Двигатель</label>
              <div className="relative">
                <select
                  className="form-select rounded-xl appearance-none"
                  value={newCar.engine}
                  onChange={(event) => handleCarInputChange('engine', event.target.value)}
                  disabled={!selectedModel || engineOptions.length === 0}
                >
                  <option value="">Не выбрано</option>
                  {engineOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <svg
                  className="pointer-events-none absolute inset-y-0 right-3 my-auto h-4 w-4 text-gray-400"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              {selectedModel && engineOptions.length === 0 && (
                <p className="mt-1 text-xs text-gray-400">Данных по двигателям нет, оставьте поле пустым.</p>
              )}
            </div>

            <div>
              <label className="form-label">Трансмиссия</label>
              <div className="relative">
                <select
                  className="form-select rounded-xl appearance-none"
                  value={newCar.transmission}
                  onChange={(event) => handleCarInputChange('transmission', event.target.value)}
                  disabled={!selectedModel || transmissionOptions.length === 0}
                >
                  <option value="">Не выбрано</option>
                  {transmissionOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <svg
                  className="pointer-events-none absolute inset-y-0 right-3 my-auto h-4 w-4 text-gray-400"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              {selectedModel && transmissionOptions.length === 0 && (
                <p className="mt-1 text-xs text-gray-400">Данных по трансмиссиям нет, оставьте поле пустым.</p>
              )}
            </div>

            <div>
              <label className="form-label">Тип топлива</label>
              <input
                type="text"
                className="form-input rounded-xl"
                value={newCar.fuel_type}
                onChange={(event) => handleCarInputChange('fuel_type', event.target.value)}
                placeholder="Бензин, Дизель, Гибрид..."
              />
            </div>

            <div>
              <label className="form-label">VIN (необязательно)</label>
              <input
                type="text"
                className="form-input rounded-xl"
                value={newCar.vin}
                onChange={(event) => handleCarInputChange('vin', event.target.value)}
                placeholder="17 символов"
                maxLength={17}
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-400">Мы сверим введённые данные с каталогом, чтобы избежать ошибок</p>
            <button type="submit" className="btn btn-primary rounded-xl shadow-md shadow-primary/20">
              Добавить автомобиль
            </button>
          </div>
        </form>

        {breakdownStats && (
          <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-800 mb-2">
              Частые поломки: {breakdownStats.vehicle.brand} {breakdownStats.vehicle.model}
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Данные по обращаемости владельцев за последние годы
            </p>
            <div className="grid md:grid-cols-3 gap-3">
              {breakdownStats.breakdowns.slice(0, 6).map((item) => (
                <div key={`${item.vehicle_model_id}-${item.year}-${item.issue_category}`} className="bg-white rounded-lg border border-gray-200 p-3">
                  <p className="text-xs uppercase text-gray-400 mb-1">{item.year}</p>
                  <p className="text-sm font-semibold text-gray-800 mb-1">{item.issue_name}</p>
                  <p className="text-xs text-gray-500">Частота: {item.frequency_per_1000} обращений на 1000 авто</p>
                  {item.average_cost && (
                    <p className="text-xs text-gray-500">Средняя стоимость: ~{item.average_cost.toLocaleString('ru-RU')} ₽</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="mt-8">
        <div className="flex items-center gap-3 mb-4">
          <WrenchScrewdriverIcon className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-semibold">Мой гараж</h2>
        </div>

        {isLoadingGarage ? (
          <div className="card text-center text-gray-500">Загрузка данных...</div>
        ) : garage.length === 0 ? (
          <div className="card text-center text-gray-500">Автомобилей пока нет. Добавьте первый автомобиль выше.</div>
        ) : (
          <div className="space-y-4">
            {garage.map((car) => (
              <div key={car.id} className="card">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {car.brand} {car.model} {car.year ? `(${car.year})` : ''}
                    </h3>
                    <p className="text-sm text-gray-500">
                      Двигатель: {car.engine || '—'} · Трансмиссия: {car.transmission || '—'} · Пробег: {car.mileage?.toLocaleString('ru-RU') || 0} км
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      className="btn btn-outline"
                      onClick={() => setExpandedCar(expandedCar === car.id ? null : car.id)}
                    >
                      {expandedCar === car.id ? 'Скрыть детали' : 'Подробнее'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline border-red-500 text-red-600 hover:bg-red-50"
                      onClick={() => handleDeleteCar(car.id)}
                      disabled={deletingCarId === car.id}
                    >
                      {deletingCarId === car.id ? 'Удаление...' : 'Удалить'}
                    </button>
                  </div>
                </div>

                {expandedCar === car.id && (
                  <div className="mt-4 border-t border-gray-200 pt-4 space-y-6">
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-3">История ремонтов</h4>
                      {car.repairs && car.repairs.length > 0 ? (
                        <ul className="space-y-3">
                          {car.repairs.map((repair) => (
                            <li key={repair.id} className="border border-gray-200 rounded-lg p-3">
                              <div className="flex items-center justify-between">
                                <p className="font-medium text-gray-900">{repair.title}</p>
                                <span className="text-xs uppercase text-gray-500">{repair.issue_category}</span>
                              </div>
                              <p className="text-sm text-gray-600 mt-1">{repair.issue_description}</p>
                              {repair.solution_description && (
                                <p className="text-sm text-emerald-600 mt-1">Решение: {repair.solution_description}</p>
                              )}
                              <div className="mt-2 text-xs text-gray-500 flex flex-wrap gap-2">
                                {repair.repair_date && <span>Дата: {new Date(repair.repair_date).toLocaleDateString('ru-RU')}</span>}
                                {repair.mileage_at_repair && <span>Пробег: {repair.mileage_at_repair.toLocaleString('ru-RU')} км</span>}
                                {repair.repair_cost && <span>Стоимость: {repair.repair_cost.toLocaleString('ru-RU')} ₽</span>}
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-gray-500">Ремонтов ещё не добавлено.</p>
                      )}
                    </div>

                    <form
                      onSubmit={(event) => handleSubmitRepair(event, car.id)}
                      className="rounded-2xl border border-gray-200 bg-white/95 shadow-lg shadow-gray-100/70 backdrop-blur-sm p-6 space-y-6"
                    >
                      <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                            <WrenchScrewdriverIcon className="h-4 w-4" />
                            <span>Карточка сервиса</span>
                          </div>
                          <h4 className="mt-3 text-lg font-semibold text-gray-900">Добавить запись о ремонте</h4>
                          <p className="text-sm text-gray-500">Расскажите, что случилось с машиной и как её починили</p>
                        </div>
                        <div className="hidden rounded-2xl border border-primary/20 bg-primary/5 px-4 py-2 text-sm font-medium text-primary md:block">
                          Информация попадёт в персональные рекомендации
                        </div>
                      </header>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label className="form-label">Название работы</label>
                          <input
                            type="text"
                            className="form-input rounded-xl"
                            value={getRepairForm(car.id).title}
                            onChange={(event) => updateRepairForm(car.id, 'title', event.target.value)}
                            placeholder="Например, замена тормозных дисков"
                            required
                          />
                        </div>

                        <div>
                          <label className="form-label">Категория</label>
                          <div className="relative">
                            <select
                              className="form-select rounded-xl appearance-none"
                              value={getRepairForm(car.id).issue_category}
                              onChange={(event) => updateRepairForm(car.id, 'issue_category', event.target.value)}
                            >
                              {ISSUE_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>{option.label}</option>
                              ))}
                            </select>
                            <svg
                              className="pointer-events-none absolute inset-y-0 right-3 my-auto h-4 w-4 text-gray-400"
                              viewBox="0 0 20 20"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </div>
                        </div>

                        <div>
                          <label className="form-label">Дата ремонта</label>
                          <input
                            type="date"
                            className="form-input rounded-xl"
                            value={getRepairForm(car.id).repair_date}
                            onChange={(event) => updateRepairForm(car.id, 'repair_date', event.target.value)}
                          />
                        </div>

                        <div>
                          <label className="form-label">Пробег при ремонте</label>
                          <div className="relative">
                            <input
                              type="number"
                              min="0"
                              className="form-input rounded-xl pr-16 focus:border-primary focus:ring-primary/50"
                              value={getRepairForm(car.id).mileage_at_repair}
                              onChange={(event) => updateRepairForm(car.id, 'mileage_at_repair', event.target.value)}
                              placeholder="0"
                            />
                            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-semibold text-gray-400">км</span>
                          </div>
                        </div>

                        <div>
                          <label className="form-label">Стоимость работ</label>
                          <div className="relative">
                            <input
                              type="number"
                              min="0"
                              step="100"
                              className="form-input rounded-xl pr-16 focus:border-primary focus:ring-primary/50"
                              value={getRepairForm(car.id).repair_cost}
                              onChange={(event) => updateRepairForm(car.id, 'repair_cost', event.target.value)}
                              placeholder="0"
                            />
                            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-semibold text-gray-400">₽</span>
                          </div>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="form-label">Описание поломки</label>
                          <textarea
                            className="form-textarea rounded-xl min-h-[130px]"
                            value={getRepairForm(car.id).issue_description}
                            onChange={(event) => updateRepairForm(car.id, 'issue_description', event.target.value)}
                            placeholder="Какие симптомы наблюдались"
                            required
                          />
                          <p className="mt-1 text-xs text-gray-400">Добавьте ключевые симптомы, чтобы ИИ дал точные рекомендации</p>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="form-label">Что было сделано</label>
                          <textarea
                            className="form-textarea rounded-xl min-h-[130px]"
                            value={getRepairForm(car.id).solution_description}
                            onChange={(event) => updateRepairForm(car.id, 'solution_description', event.target.value)}
                            placeholder="Например, замена тормозных колодок и дисков, диагностика ABS"
                          />
                        </div>
                      </div>

                      <footer className="flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-gray-400">Каждая запись помогает нам строить аналитику и подбирать советы по обслуживанию</p>
                        <button type="submit" className="btn btn-primary rounded-xl shadow-md shadow-primary/20">Сохранить ремонт</button>
                      </footer>
                    </form>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
