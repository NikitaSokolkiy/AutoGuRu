/**
 * AI API functions
 * Функции для работы с AI сервисом
 */

import api from './axios.js';

/**
 * Анализ симптомов с помощью AI
 * @param {Object} data - Данные для анализа
 * @param {string} data.symptoms - Описание симптомов
 * @param {string} data.brand - Марка автомобиля (опционально)
 * @param {string} data.model - Модель автомобиля (опционально)
 * @param {number} data.year - Год выпуска (опционально)
 * @param {string} data.node - Узел автомобиля (опционально)
 * @returns {Promise<Object>} Результат анализа
 */
export const analyzeSymptoms = async (data) => {
  const response = await api.post('/ai/predict', data);
  return response.data.data;
};

/**
 * Проверка здоровья AI сервиса
 * @returns {Promise<Object>} Статус AI сервиса
 */
export const checkAIHealth = async () => {
  const response = await api.get('/ai/health');
  return response.data.data;
};

/**
 * Получить историю диагнозов пользователя
 * @param {Object} params - Параметры запроса
 * @param {number} params.limit - Количество записей
 * @param {number} params.offset - Смещение
 * @returns {Promise<Object>} История диагнозов
 */
export const getUserDiagnoses = async (params = {}) => {
  const response = await api.get('/ai/diagnoses', { params });
  return response.data.data;
};

/**
 * Получить детали диагноза
 * @param {number} diagnosisId - ID диагноза
 * @returns {Promise<Object>} Детали диагноза
 */
export const getDiagnosis = async (diagnosisId) => {
  const response = await api.get(`/ai/diagnoses/${diagnosisId}`);
  return response.data.data;
};

/**
 * Оставить обратную связь по диагнозу
 * @param {number} diagnosisId - ID диагноза
 * @param {Object} feedback - Обратная связь
 * @param {boolean} feedback.helpful - Помог ли диагноз
 * @param {string} feedback.actualDiagnosis - Что оказалось на самом деле
 * @param {string} feedback.feedback - Комментарий пользователя
 * @returns {Promise<Object>} Обновленный диагноз
 */
export const addDiagnosisFeedback = async (diagnosisId, feedback) => {
  const response = await api.put(`/ai/diagnoses/${diagnosisId}/feedback`, feedback);
  return response.data.data;
};

/**
 * Получить похожие посты для диагноза
 * @param {number} diagnosisId - ID диагноза
 * @returns {Promise<Object>} Похожие посты
 */
export const getSimilarPosts = async (diagnosisId) => {
  const response = await api.get(`/ai/diagnoses/${diagnosisId}/similar-posts`);
  return response.data.data;
};

/**
 * Получить статистику AI диагностики
 * @returns {Promise<Object>} Статистика
 */
export const getAIStats = async () => {
  const response = await api.get('/ai/stats');
  return response.data.data;
};


