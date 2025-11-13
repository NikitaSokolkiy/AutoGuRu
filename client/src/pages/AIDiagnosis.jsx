import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyzeSymptoms, addDiagnosisFeedback, getSimilarPosts, getUserDiagnoses, getAIStats } from '../api/ai.js';
import { Button, Card, Input, Textarea, Select, Alert } from '../components/ui/index.js';
import { 
  SparklesIcon, 
  LightBulbIcon, 
  CheckCircleIcon, 
  XCircleIcon,
  HandThumbUpIcon,
  HandThumbDownIcon,
  QuestionMarkCircleIcon,
  ChatBubbleLeftRightIcon,
  PlusCircleIcon,
  ChartBarIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';

export default function AIDiagnosisImproved() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    symptoms: '',
    brand: '',
    model: '',
    year: '',
    node: '',
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [diagnosisId, setDiagnosisId] = useState(null);
  
  // Обратная связь
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  
  // Похожие посты
  const [similarPosts, setSimilarPosts] = useState([]);
  const [showSimilarPosts, setShowSimilarPosts] = useState(false);
  const [similarPostsLoading, setSimilarPostsLoading] = useState(false);
  
  // История диагнозов
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  
  // Статистика
  const [stats, setStats] = useState(null);
  const [showStats, setShowStats] = useState(false);
  // Фильтры истории
  const [historyFilters, setHistoryFilters] = useState({ node: '', source: '' });

  const nodes = [
    { value: '', label: 'Не указан' },
    { value: 'engine', label: 'Двигатель' },
    { value: 'transmission', label: 'Трансмиссия' },
    { value: 'suspension', label: 'Подвеска' },
    { value: 'brakes', label: 'Тормоза' },
    { value: 'electrical', label: 'Электрика' },
    { value: 'cooling', label: 'Охлаждение' },
    { value: 'fuel', label: 'Топливная система' },
    { value: 'exhaust', label: 'Выхлопная система' },
    { value: 'body', label: 'Кузов' },
    { value: 'other', label: 'Другое' },
  ];

  // Загрузка статистики при монтировании
  useEffect(() => {
    loadStats();
  }, []);

  // Загрузка истории при входе пользователя
  useEffect(() => {
    if (user) {
      loadHistory();
    }
  }, [user]);

  const loadStats = async () => {
    try {
      const data = await getAIStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const loadHistory = async () => {
    if (!user) return;
    try {
      const data = await getUserDiagnoses({ limit: 5 });
      setHistory(data.diagnoses || []);
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setDiagnosisId(null);
    setShowFeedback(false);
    setFeedbackSubmitted(false);
    setSimilarPosts([]);
    setShowSimilarPosts(false);
    
    if (!formData.symptoms.trim()) {
      setError('Пожалуйста, опишите симптомы проблемы');
      return;
    }

    if (formData.symptoms.trim().length < 10) {
      setError('Описание симптомов должно быть не менее 10 символов');
      return;
    }

    setLoading(true);

    try {
      const data = {
        symptoms: formData.symptoms.trim(),
        brand: formData.brand || undefined,
        model: formData.model || undefined,
        year: formData.year ? Number(formData.year) : undefined,
        node: formData.node || undefined,
      };

      const response = await analyzeSymptoms(data);
      setResult(response);
      setDiagnosisId(response.diagnosisId);
      toast.success('Анализ завершен успешно!');
      
      // Показать обратную связь через 2 секунды
      setTimeout(() => {
        setShowFeedback(true);
      }, 2000);
      
      // Обновить историю
      if (user) {
        loadHistory();
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Ошибка при анализе симптомов';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (helpful) => {
    if (!diagnosisId) {
      toast.error('ID диагноза не найден');
      return;
    }

    setFeedbackLoading(true);
    try {
      await addDiagnosisFeedback(diagnosisId, { helpful });
      setFeedbackSubmitted(true);
      toast.success(helpful ? '👍 Спасибо за обратную связь!' : '👎 Спасибо, мы учтем это');
      
      // Обновить статистику
      loadStats();
      
      // Если помогло - показать похожие посты
      if (helpful) {
        loadSimilarPosts();
      }
    } catch (error) {
      toast.error('Не удалось сохранить обратную связь');
    } finally {
      setFeedbackLoading(false);
    }
  };

  const handleHistoryFilterChange = (e) => {
    setHistoryFilters({
      ...historyFilters,
      [e.target.name]: e.target.value,
    });
  };

  const loadSimilarPosts = async () => {
    if (!diagnosisId) return;
    
    setSimilarPostsLoading(true);
    try {
      const data = await getSimilarPosts(diagnosisId);
      setSimilarPosts(data.similar_posts || []);
      setShowSimilarPosts(true);
    } catch (error) {
      console.error('Failed to load similar posts:', error);
    } finally {
      setSimilarPostsLoading(false);
    }
  };

  const handleCreatePost = () => {
    if (!user) {
      toast.error('Необходимо войти в систему');
      navigate('/login');
      return;
    }
    
    // Перенаправляем на страницу создания поста с предзаполненными данными
    const postData = {
      title: `Проблема: ${result.prediction}`,
      body: `Симптомы: ${formData.symptoms}\n\nДиагноз AI: ${result.prediction} (${Math.round(result.probability * 100)}% вероятность)`,
      node: formData.node,
    };
    
    navigate('/posts/create', { state: { aiDiagnosis: postData } });
  };

  const getConfidenceColor = (confidence) => {
    switch (confidence?.toLowerCase()) {
      case 'высокая':
        return 'text-green-600 bg-green-100';
      case 'средняя':
        return 'text-yellow-600 bg-yellow-100';
      case 'низкая':
        return 'text-orange-600 bg-orange-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getSourceLabel = (source) => {
    const labels = {
      'rule_engine': 'Экспертные правила',
      'rule_engine_low_confidence': 'Экспертные правила (низкая уверенность)',
      'ml_model': 'ML модель',
      'ml_model_low_confidence': 'ML модель (низкая уверенность)',
      'rule_engine_default': 'Экспертные правила (по умолчанию)',
    };
    return labels[source] || source;
  };

  const exampleSymptoms = [
    {
      text: 'машина не заводится утром, стартер крутит но не схватывает',
      node: 'engine',
      description: 'Проблемы с запуском двигателя'
    },
    {
      text: 'скрип при торможении, металлический звук',
      node: 'brakes',
      description: 'Проблемы с тормозами'
    },
    {
      text: 'коробка передач плохо переключается, хруст при переключении',
      node: 'transmission',
      description: 'Проблемы с трансмиссией'
    },
    {
      text: 'стук в передней подвеске на ямах и кочках',
      node: 'suspension',
      description: 'Проблемы с подвеской'
    },
  ];

  const loadExample = (example) => {
    setFormData({
      ...formData,
      symptoms: example.text,
      node: example.node,
    });
    setError('');
    setResult(null);
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Заголовок */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <SparklesIcon className="h-10 w-10 text-blue-600" />
          <h1 className="text-4xl font-bold text-gray-900">ИИ Диагностика</h1>
        </div>
        <p className="text-lg text-gray-600">
          Опишите симптомы проблемы с вашим автомобилем, и наш ИИ поможет определить вероятную причину
        </p>
      </div>

      {/* Статистика AI (компактная версия) */}
      {stats && (
        <div className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">{stats.totalDiagnoses}</div>
              <div className="text-xs text-gray-600">Диагнозов</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{stats.accuracy || 0}%</div>
              <div className="text-xs text-gray-600">Точность</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">{stats.avgProbability || 0}%</div>
              <div className="text-xs text-gray-600">Ср. уверенность</div>
            </div>
            <div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowStats(!showStats)}
                className="text-blue-600"
              >
                {showStats ? 'Скрыть' : 'Подробнее'}
              </Button>
            </div>
          </div>
          
          {showStats && stats.topPredictions && stats.topPredictions.length > 0 && (
            <div className="mt-4 pt-4 border-t border-blue-200">
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Топ-5 проблем:</h4>
              <div className="space-y-1">
                {stats.topPredictions.map((pred, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span className="text-gray-700">{pred.prediction}</span>
                    <span className="text-gray-500 font-mono">{pred.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <Alert type="error" title="Ошибка" onClose={() => setError('')} className="mb-6">
          {error}
        </Alert>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Левая колонка: Форма */}
        <div className="lg:col-span-1">
          <Card>
            <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
              <LightBulbIcon className="h-6 w-6 text-blue-600" />
              Описание проблемы
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Textarea
                label="Симптомы проблемы *"
                name="symptoms"
                rows={6}
                value={formData.symptoms}
                onChange={handleChange}
                placeholder="Например: машина не заводится утром, стартер крутит но не схватывает..."
                helperText="Подробно опишите симптомы. Минимум 10 символов."
                required
              />

              <Select
                label="Узел автомобиля"
                name="node"
                value={formData.node}
                onChange={handleChange}
                options={nodes}
                helperText="Укажите проблемный узел (необязательно)"
              />

              <Input
                label="Марка автомобиля"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                placeholder="Например: Toyota"
              />

              <Input
                label="Модель автомобиля"
                name="model"
                value={formData.model}
                onChange={handleChange}
                placeholder="Например: Camry"
              />

              <Input
                label="Год выпуска"
                name="year"
                type="number"
                value={formData.year}
                onChange={handleChange}
                placeholder="Например: 2015"
                min="1900"
                max={new Date().getFullYear() + 1}
              />

              <Button
                type="submit"
                variant="primary"
                loading={loading}
                fullWidth
                className="mt-6"
              >
                <SparklesIcon className="h-5 w-5 mr-2" />
                Проанализировать
              </Button>
            </form>

            {/* Примеры */}
            <div className="mt-6 pt-6 border-t">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Примеры:</h3>
              <div className="space-y-2">
                {exampleSymptoms.map((example, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => loadExample(example)}
                    className="w-full text-left p-2 text-sm bg-gray-50 hover:bg-gray-100 rounded border border-gray-200 transition-colors"
                  >
                    <div className="font-medium text-gray-800">{example.description}</div>
                    <div className="text-xs text-gray-600 mt-1 truncate">{example.text}</div>
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* История диагнозов */}
          {user && history.length > 0 && (
            <Card className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <ClockIcon className="h-5 w-5 text-gray-600" />
                  История диагнозов
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowHistory(!showHistory)}
                >
                  {showHistory ? 'Скрыть' : 'Показать'}
                </Button>
              </div>
              {showHistory && (
                <div>
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <Select
                      label="Фильтр по узлу"
                      name="node"
                      value={historyFilters.node}
                      onChange={handleHistoryFilterChange}
                      options={[{ value: '', label: 'Все узлы' }, ...nodes]}
                    />
                    <Select
                      label="Источник"
                      name="source"
                      value={historyFilters.source}
                      onChange={handleHistoryFilterChange}
                      options={[
                        { value: '', label: 'Любой' },
                        { value: 'rule_engine', label: getSourceLabel('rule_engine') },
                        { value: 'ml_model', label: getSourceLabel('ml_model') },
                      ]}
                    />
                  </div>
                  <div className="space-y-2">
                    {(history || [])
                      .filter((item) => (historyFilters.node ? item.node === historyFilters.node : true))
                      .filter((item) => (historyFilters.source ? item.source === historyFilters.source : true))
                      .map((item) => (
                    <div key={item.id} className="p-3 bg-gray-50 rounded border border-gray-200 text-sm">
                      <div className="flex items-center justify-between">
                        <div className="font-medium text-gray-800 truncate">{item.prediction}</div>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                          {getSourceLabel(item.source)}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                        <span>{new Date(item.createdAt || item.created_at).toLocaleDateString()}</span>
                        <span>• {Math.round(item.probability * 100)}%</span>
                        {item.node && <span>• {item.node}</span>}
                      </div>
                    </div>
                  ))}
                  </div>
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Правая колонка: Результаты */}
        <div className="lg:col-span-2">
          {!result && !loading && (
            <Card className="h-full flex items-center justify-center bg-gray-50 min-h-[500px]">
              <div className="text-center text-gray-500">
                <SparklesIcon className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                <p className="text-lg">Заполните форму и нажмите "Проанализировать"</p>
                <p className="text-sm mt-2">ИИ поможет определить причину проблемы</p>
              </div>
            </Card>
          )}

          {loading && (
            <Card className="h-full flex items-center justify-center min-h-[500px]">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Анализирую симптомы...</p>
              </div>
            </Card>
          )}

          {result && (
            <div className="space-y-6">
              {/* Результат диагноза */}
              <Card>
                <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
                  <CheckCircleIcon className="h-6 w-6 text-green-600" />
                  Результат анализа
                </h2>

                {/* Предсказание */}
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Вероятная причина:</h3>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-lg font-semibold text-blue-900">{result.prediction}</p>
                  </div>
                </div>

                {/* Вероятность и уверенность */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="text-sm text-gray-600 mb-1">Вероятность</div>
                    <div className="text-2xl font-bold text-gray-900">
                      {Math.round(result.probability * 100)}%
                    </div>
                  </div>
                  <div className={`rounded-lg p-4 ${getConfidenceColor(result.confidence)}`}>
                    <div className="text-sm mb-1">Уверенность</div>
                    <div className="text-xl font-semibold">{result.confidence || 'Не указана'}</div>
                  </div>
                </div>

                {/* Источник */}
                <div className="mb-6">
                  <div className="text-sm text-gray-600 mb-1">Источник предсказания:</div>
                  <div className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-gray-100 text-gray-700">
                    {getSourceLabel(result.source)}
                  </div>
                </div>

                {/* Рекомендации */}
                {result.advice && result.advice.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-gray-700 mb-3">Рекомендации:</h3>
                    <ul className="space-y-2">
                      {result.advice.map((advice, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-blue-600 mt-1">•</span>
                          <span className="text-gray-700">{advice}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Ключевые слова */}
                {result.keywords && result.keywords.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-gray-700 mb-2">Извлеченные ключевые слова:</h3>
                    <div className="flex flex-wrap gap-2">
                      {result.keywords.map((keyword, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </Card>

              {/* Обратная связь */}
              {showFeedback && !feedbackSubmitted && diagnosisId && (
                <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
                  <h3 className="text-lg font-semibold mb-4 text-center">
                    Этот диагноз оказался верным?
                  </h3>
                  <div className="flex gap-3 justify-center">
                    <Button
                      variant="success"
                      onClick={() => handleFeedback(true)}
                      loading={feedbackLoading}
                      className="flex-1"
                    >
                      <HandThumbUpIcon className="h-5 w-5 mr-2" />
                      Да, помогло
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => handleFeedback(false)}
                      loading={feedbackLoading}
                      className="flex-1"
                    >
                      <HandThumbDownIcon className="h-5 w-5 mr-2" />
                      Нет, другое
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => setShowFeedback(false)}
                    >
                      <QuestionMarkCircleIcon className="h-5 w-5 mr-2" />
                      Пока не знаю
                    </Button>
                  </div>
                </Card>
              )}

              {feedbackSubmitted && (
                <Card className="bg-green-50 border-green-200">
                  <div className="text-center text-green-800">
                    <CheckCircleIcon className="h-12 w-12 mx-auto mb-3 text-green-600" />
                    <p className="font-semibold">Спасибо за обратную связь!</p>
                    <p className="text-sm mt-2">Ваш отзыв поможет улучшить точность диагностики.</p>
                  </div>
                </Card>
              )}

              {/* Действия */}
              <Card>
                <h3 className="text-lg font-semibold mb-4">Что делать дальше?</h3>
                <div className="grid md:grid-cols-2 gap-3">
                  <Button
                    variant="primary"
                    onClick={handleCreatePost}
                    className="w-full"
                  >
                    <PlusCircleIcon className="h-5 w-5 mr-2" />
                    Создать пост и спросить сообщество
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={loadSimilarPosts}
                    loading={similarPostsLoading}
                    className="w-full"
                  >
                    <ChatBubbleLeftRightIcon className="h-5 w-5 mr-2" />
                    Посмотреть похожие случаи
                  </Button>
                </div>
              </Card>

              {/* Похожие посты */}
              {showSimilarPosts && similarPosts.length > 0 && (
                <Card>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <ChatBubbleLeftRightIcon className="h-5 w-5 text-blue-600" />
                    Похожие случаи из сообщества ({similarPosts.length})
                  </h3>
                  <div className="space-y-3">
                    {similarPosts.map((post) => (
                      <div
                        key={post.id}
                        className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors cursor-pointer"
                        onClick={() => navigate(`/posts/${post.id}`)}
                      >
                        <h4 className="font-semibold text-gray-900 mb-2">{post.title}</h4>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>{post.author?.name}</span>
                          {post.car && (
                            <span>• {post.car.brand} {post.car.model}</span>
                          )}
                          <span>• {new Date(post.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Информация о системе */}
      <Card className="mt-6 bg-blue-50 border-blue-200">
        <div className="flex items-start gap-4">
          <SparklesIcon className="h-6 w-6 text-blue-600 flex-shrink-0 mt-1" />
          <div>
            <h3 className="font-semibold text-blue-900 mb-2">Как работает ИИ диагностика?</h3>
            <p className="text-sm text-blue-800 mb-2">
              Система использует <strong>гибридный подход</strong>, сочетающий экспертные правила и машинное обучение:
            </p>
            <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
              <li><strong>Rule-Based система</strong> - мгновенный анализ на основе экспертных правил</li>
              <li><strong>ML модель</strong> - обученная модель Random Forest для более точных предсказаний</li>
              <li>Система автоматически выбирает лучший результат из двух методов</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}

