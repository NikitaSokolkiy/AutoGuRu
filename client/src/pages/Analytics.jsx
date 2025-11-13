import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  fetchGarage,
  fetchBrands,
  fetchModelsByBrand,
  fetchBreakdownStats,
} from '../api/cars.js';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

const CATEGORY_LABELS = {
  engine: 'Двигатель',
  transmission: 'Трансмиссия',
  suspension: 'Подвеска',
  brakes: 'Тормозная система',
  electrical: 'Электрика',
  cooling: 'Охлаждение',
  fuel: 'Топливная система',
  exhaust: 'Выхлопная система',
  body: 'Кузов',
  interior: 'Интерьер',
  other: 'Прочее',
};

const SOURCE_OPTIONS = [
  { id: 'garage', label: 'Мой гараж' },
  { id: 'catalog', label: 'Каталог моделей' },
];

export default function Analytics() {
  const [source, setSource] = useState('garage');
  const [garageCars, setGarageCars] = useState([]);
  const [garageAccessible, setGarageAccessible] = useState(true);
  const [brands, setBrands] = useState([]);
  const [models, setModels] = useState([]);

  const [selectedGarageCarId, setSelectedGarageCarId] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedModelId, setSelectedModelId] = useState('');
  const [selectedYear, setSelectedYear] = useState('');

  const [vehicleInfo, setVehicleInfo] = useState(null);
  const [breakdownData, setBreakdownData] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [trendMultiData, setTrendMultiData] = useState([]);
  const [trendCategories, setTrendCategories] = useState([]);
  const [aiRecommendations, setAiRecommendations] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState('');

  const formatCategoryLabel = (category) => CATEGORY_LABELS[category] || category;

  const resetAnalyticsState = () => {
    setVehicleInfo(null);
    setBreakdownData([]);
    setTrendData([]);
    setTrendMultiData([]);
    setTrendCategories([]);
    setAiRecommendations([]);
    setStatsError('');
  };

  useEffect(() => {
    const loadInitial = async () => {
      try {
        const brandList = await fetchBrands();
        setBrands(brandList || []);
      } catch (error) {
        console.error('Не удалось загрузить бренды', error);
        toast.error('Не удалось загрузить бренды');
      }

      try {
        const garage = await fetchGarage();
        setGarageCars(garage || []);
        setGarageAccessible(true);
      } catch (error) {
        if (error?.response?.status === 401) {
          setGarageAccessible(false);
          setGarageCars([]);
        } else {
          console.error('Ошибка загрузки гаража', error);
          toast.error('Не удалось загрузить автомобили из гаража');
        }
      } finally {
        setLoadingInitial(false);
      }
    };

    loadInitial();
  }, []);

  useEffect(() => {
    if (!selectedBrand) {
      setModels([]);
      setSelectedModelId('');
      return;
    }

    const loadModels = async () => {
      try {
        const data = await fetchModelsByBrand(selectedBrand);
        setModels(data || []);
      } catch (error) {
        console.error('Ошибка получения моделей', error);
        toast.error('Не удалось получить модели выбранной марки');
      }
    };

    loadModels();
  }, [selectedBrand]);

  const activeGarageCar = useMemo(() => {
    if (source !== 'garage') {
      return null;
    }
    return garageCars.find((car) => car.id === Number(selectedGarageCarId)) || null;
  }, [source, garageCars, selectedGarageCarId]);

  const activeCatalogModel = useMemo(() => {
    if (source !== 'catalog') {
      return null;
    }
    return models.find((item) => item.id === Number(selectedModelId)) || null;
  }, [source, models, selectedModelId]);

  const activeModel = source === 'garage' ? activeGarageCar?.catalogEntry : activeCatalogModel;

  const availableYears = useMemo(() => {
    if (!activeModel) {
      return [];
    }
    const currentYear = new Date().getFullYear();
    const start = activeModel.start_year || currentYear;
    const end = activeModel.end_year ?? currentYear;
    const actualStart = start;
    const actualEnd = activeModel.end_year ? end : Math.max(currentYear, start);
    if (actualStart > actualEnd) {
      return [actualStart];
    }
    const years = [];
    for (let year = actualStart; year <= actualEnd; year += 1) {
      years.push(year);
    }
    return years.sort((a, b) => b - a);
  }, [activeModel]);

  useEffect(() => {
    if (!activeModel) {
      if (selectedYear) {
        setSelectedYear('');
      }
      return;
    }

    const years = availableYears;
    const preferredYear = source === 'garage' && activeGarageCar?.year ? Number(activeGarageCar.year) : null;

    if (selectedYear) {
      const numericSelected = Number(selectedYear);
      if (!years.includes(numericSelected)) {
        if (preferredYear && years.includes(preferredYear)) {
          setSelectedYear(String(preferredYear));
        } else if (years.length > 0 && source === 'garage') {
          setSelectedYear(String(years[0]));
        } else {
          setSelectedYear('');
        }
      }
      return;
    }

    if (preferredYear && years.includes(preferredYear)) {
      setSelectedYear(String(preferredYear));
    } else if (source === 'garage' && years.length > 0) {
      setSelectedYear(String(years[0]));
    }
  }, [activeModel, availableYears, source, activeGarageCar, selectedYear]);

  const activeVehicleModelId = activeModel?.id || null;

  const categoryDistribution = useMemo(() => {
    if (!breakdownData.length) {
      return [];
    }
    const map = breakdownData.reduce((acc, item) => {
      const key = item.issue_category || 'Не указано';
      const value = item.frequency_per_1000 || 0;
      acc[key] = (acc[key] || 0) + value;
      return acc;
    }, {});
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [breakdownData]);

  const topIssuesData = useMemo(() => {
    if (!breakdownData.length) {
      return [];
    }
    return [...breakdownData]
      .map((item) => ({
        issue: item.issue_name,
        category: item.issue_category,
        frequency: item.frequency_per_1000,
        cost: item.average_cost,
        year: item.year,
      }))
      .sort((a, b) => b.frequency - a.frequency);
  }, [breakdownData]);

  const summary = useMemo(() => {
    if (!breakdownData.length) {
      return {
        totalCases: 0,
        avgCost: null,
        avgDowntime: null,
      };
    }

    const totalCases = breakdownData.reduce((acc, item) => acc + (item.frequency_per_1000 || 0), 0);

    const costValues = breakdownData.filter((item) => item.average_cost !== null && item.average_cost !== undefined);
    const avgCost = costValues.length
      ? Math.round(
          costValues.reduce((acc, item) => acc + item.average_cost * (item.frequency_per_1000 || 1), 0) /
            costValues.reduce((acc, item) => acc + (item.frequency_per_1000 || 1), 0),
        )
      : null;

    const downtimeValues = breakdownData.filter(
      (item) => item.average_downtime_days !== null && item.average_downtime_days !== undefined,
    );
    const avgDowntime = downtimeValues.length
      ? (
          downtimeValues.reduce((acc, item) => acc + item.average_downtime_days * (item.frequency_per_1000 || 1), 0) /
          downtimeValues.reduce((acc, item) => acc + (item.frequency_per_1000 || 1), 0)
        ).toFixed(1)
      : null;

    return {
      totalCases,
      avgCost,
      avgDowntime,
    };
  }, [breakdownData]);

  const hasCategoryTrend = trendMultiData.length > 0 && trendCategories.length > 0;
  const hasTotalTrend = trendData.length > 0;

  const handleSourceChange = (nextSource) => {
    if (nextSource === source) {
      return;
    }
    setSource(nextSource);
    setSelectedGarageCarId('');
    setSelectedBrand('');
    setSelectedModelId('');
    setSelectedYear('');
    resetAnalyticsState();
  };

  const canLoadAnalytics = () => {
    if (!activeVehicleModelId) {
      return false;
    }

    if (source === 'garage') {
      return Boolean(selectedGarageCarId);
    }

    return Boolean(selectedBrand && selectedModelId);
  };

  const handleLoadAnalytics = async () => {
    if (!activeVehicleModelId) {
      toast.error('Выберите автомобиль для анализа');
      return;
    }

    setStatsLoading(true);
    setStatsError('');

    try {
      const result = await fetchBreakdownStats({
        vehicleModelId: activeVehicleModelId,
        year: selectedYear ? Number(selectedYear) : undefined,
      });

      setVehicleInfo(result.vehicle);
      setBreakdownData(result.breakdowns || []);
      setTrendData(result.trend || []);
       setTrendMultiData(result.trendByCategory || []);
       setTrendCategories(result.trendCategories || []);
      setAiRecommendations(result.recommendations || []);

      if (!result.breakdowns || result.breakdowns.length === 0) {
        setStatsError('Для выбранной конфигурации пока нет статистики поломок');
      }
    } catch (error) {
      console.error('Ошибка загрузки статистики', error);
      resetAnalyticsState();
      setStatsError(error.response?.data?.message || 'Не удалось загрузить аналитику');
    } finally {
      setStatsLoading(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          📊 Аналитика по поломкам
        </h1>
        <p className="text-gray-600 text-lg">
          Статистика надежности, типичных проблем и стоимости ремонта для вашего автомобиля
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Выбор автомобиля</h2>
        </div>

        <div className="flex flex-wrap gap-3 mb-6">
          {SOURCE_OPTIONS.map((option) => (
            <button
              key={option.id}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                source === option.id
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/50 scale-105'
                  : 'bg-gray-50 text-gray-700 border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50'
              }`}
              onClick={() => handleSourceChange(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>

        {source === 'garage' ? (
          <div className="space-y-4">
            {!garageAccessible && (
              <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded">
                Авторизуйтесь, чтобы анализировать собственные автомобили. Пока можно воспользоваться каталогом.
              </div>
            )}

            <div>
              <label className="form-label">Выберите автомобиль из гаража</label>
              <select
                className="form-select"
                value={selectedGarageCarId}
                onChange={(event) => {
                  setSelectedGarageCarId(event.target.value);
                  resetAnalyticsState();
                }}
                disabled={!garageCars.length}
              >
                <option value="">Не выбрано</option>
                {garageCars.map((car) => (
                  <option key={car.id} value={car.id}>
                    {car.brand} {car.model} · {car.year || 'год?'} · {car.mileage?.toLocaleString('ru-RU') || 0} км
                  </option>
                ))}
              </select>
            </div>

            {activeGarageCar && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm text-gray-600">
                <p>
                  VIN: {activeGarageCar.vin || '—'} · Двигатель: {activeGarageCar.engine || '—'} · Трансмиссия: {activeGarageCar.transmission || '—'}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="form-label">Марка</label>
              <select
                className="form-select"
                value={selectedBrand}
                onChange={(event) => {
                  setSelectedBrand(event.target.value);
                  setSelectedModelId('');
                  resetAnalyticsState();
                }}
              >
                <option value="">Выберите марку</option>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">Модель</label>
              <select
                className="form-select"
                value={selectedModelId}
                onChange={(event) => {
                  setSelectedModelId(event.target.value);
                  resetAnalyticsState();
                }}
                disabled={!selectedBrand || !models.length}
              >
                <option value="">Выберите модель</option>
                {models.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.model}
                    {item.generation ? ` (${item.generation})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">Год выпуска</label>
              <select
                className="form-select"
                value={selectedYear}
                onChange={(event) => setSelectedYear(event.target.value)}
                disabled={!activeModel || !availableYears.length}
              >
                <option value="">Все годы</option>
                {availableYears.map((yearOption) => (
                  <option key={yearOption} value={yearOption}>
                    {yearOption}
                  </option>
                ))}
              </select>
            </div>

            {activeCatalogModel && (
              <div className="md:col-span-3 bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm text-gray-600">
                <p>
                  Кузов: {activeCatalogModel.body_type || '—'} · Привод: {activeCatalogModel.drivetrain || '—'} · Выпуск:
                  {' '}
                  {activeCatalogModel.start_year || '—'} – {activeCatalogModel.end_year ?? 'н.в.'}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="mt-6 flex items-center gap-4">
          <button
            className={`px-8 py-3 rounded-lg font-semibold text-white shadow-lg transition-all duration-200 ${
              !canLoadAnalytics() || statsLoading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 hover:shadow-xl hover:scale-105'
            }`}
            onClick={handleLoadAnalytics}
            disabled={!canLoadAnalytics() || statsLoading}
          >
            {statsLoading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Загрузка...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Показать аналитику
              </span>
            )}
          </button>

          {statsError && (
            <div className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 rounded-lg text-red-700">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm font-medium">{statsError}</span>
            </div>
          )}
        </div>
      </div>

      {vehicleInfo && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 mb-6 border border-blue-200 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-lg font-semibold mb-2 text-gray-800">Выбранный автомобиль</h2>
              <div className="flex flex-wrap gap-4 text-gray-700">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xl">{vehicleInfo.brand} {vehicleInfo.model}</span>
                  {vehicleInfo.generation && <span className="text-gray-600">({vehicleInfo.generation})</span>}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Выпуск: {vehicleInfo.start_year || 'неизвестно'} – {vehicleInfo.end_year ?? 'н.в.'}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  Кузов: {vehicleInfo.body_type || '—'}
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Привод: {vehicleInfo.drivetrain || '—'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {statsLoading && (
        <div className="flex justify-center items-center min-h-[200px]">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
        </div>
      )}

      {!statsLoading && !breakdownData.length && vehicleInfo && !statsError && (
        <div className="card text-center text-gray-500">Нет данных для выбранного автомобиля.</div>
      )}

      {!statsLoading && breakdownData.length > 0 && (
        <>
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
              </div>
              <p className="text-5xl font-bold text-blue-700 mb-2">{summary.totalCases}</p>
              <p className="text-gray-700 font-medium">
                Случаев на 1000 авто {selectedYear ? `в ${selectedYear} г.` : 'за весь период'}
              </p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <p className="text-5xl font-bold text-green-700 mb-2">
                {summary.avgCost ? `${summary.avgCost.toLocaleString('ru-RU')} ₽` : '—'}
              </p>
              <p className="text-gray-700 font-medium">Средний чек ремонта</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <p className="text-5xl font-bold text-purple-700 mb-2">
                {summary.avgDowntime ? `${summary.avgDowntime} дн` : '—'}
              </p>
              <p className="text-gray-700 font-medium">Средний простой авто</p>
            </div>
          </div>

          {aiRecommendations.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-800">Рекомендации ИИ</h2>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {aiRecommendations.map((rec, index) => (
                  <div key={`${rec.issue}-${index}`} className="border-2 border-gray-200 rounded-xl p-5 bg-gradient-to-br from-gray-50 to-white hover:border-blue-300 hover:shadow-md transition-all duration-200">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-gray-800">
                        {index + 1}. {rec.issue}
                      </h3>
                      {rec.probabilityPercent !== null && (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                          {rec.probabilityPercent}%
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 items-center text-sm text-gray-600 mb-2">
                      <span className="px-2 py-1 bg-white border border-gray-200 rounded">
                        Узел: {rec.focus}
                      </span>
                      {rec.recommendedMileage && (
                        <span className="px-2 py-1 bg-white border border-gray-200 rounded">
                          Пробег: {rec.recommendedMileage.toLocaleString('ru-RU')} км
                        </span>
                      )}
                      {rec.riskLevel && (
                        <span
                          className={`px-2 py-1 rounded text-white ${
                            rec.riskLevel === 'critical'
                              ? 'bg-red-600'
                              : rec.riskLevel === 'high'
                              ? 'bg-red-500'
                              : rec.riskLevel === 'medium'
                              ? 'bg-yellow-500'
                              : 'bg-green-500'
                          }`}
                        >
                          Риск: {rec.riskLevel === 'critical' ? 'критический' : rec.riskLevel === 'high' ? 'высокий' : rec.riskLevel === 'medium' ? 'средний' : 'низкий'}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed">{rec.advice}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Топ поломок
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={topIssuesData.slice(0, 8)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="issue" angle={-15} textAnchor="end" height={80} interval={0} />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value} случаев`, 'Частота']} />
                  <Bar dataKey="frequency" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                </svg>
                Распределение по узлам
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={90}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value}`, 'Случаев']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
            <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
              </svg>
              Динамика поломок по годам
            </h2>
            {hasCategoryTrend ? (
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={trendMultiData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip formatter={(value, name) => [`${value}`, name]} />
                  <Legend />
                  {trendCategories.map((category, index) => (
                    <Line
                      key={category}
                      type="monotone"
                      dataKey={category}
                      name={formatCategoryLabel(category)}
                      stroke={COLORS[index % COLORS.length]}
                      strokeWidth={2}
                      dot={false}
                    />
                  ))}
                  <Line type="monotone" dataKey="total" name="Всего случаев" stroke="#1F2937" strokeDasharray="5 5" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : hasTotalTrend ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value}`, 'Случаев']} />
                  <Legend />
                  <Line type="monotone" dataKey="value" stroke="#10B981" name="Случаев" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-gray-500 py-16">Для выбранных параметров нет динамики по годам.</div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
              <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              Детальная статистика
            </h2>
            <div className="overflow-x-auto">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">Узел</th>
                      <th className="px-4 py-3 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">Поломка</th>
                      <th className="px-4 py-3 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">Год</th>
                      <th className="px-4 py-3 text-right text-sm font-bold text-gray-700 uppercase tracking-wider">Случаев</th>
                      <th className="px-4 py-3 text-right text-sm font-bold text-gray-700 uppercase tracking-wider">Средний чек</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {topIssuesData.slice(0, 20).map((issue, index) => (
                      <tr key={`${issue.issue}-${issue.year}-${index}`} className="hover:bg-blue-50 transition-colors duration-150">
                        <td className="px-4 py-3 text-sm">
                          <span className="px-3 py-1 bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 rounded-full font-medium text-xs">
                            {formatCategoryLabel(issue.category)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-800">{issue.issue}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{issue.year || '—'}</td>
                        <td className="px-4 py-3 text-sm text-right font-bold text-gray-900">{issue.frequency}</td>
                        <td className="px-4 py-3 text-sm text-right font-semibold text-gray-700">
                          {issue.cost ? `${issue.cost.toLocaleString('ru-RU')} ₽` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

