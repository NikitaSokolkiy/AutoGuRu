import { Link } from 'react-router-dom';
import {  WrenchScrewdriverIcon, ChartBarIcon, SparklesIcon } from '@heroicons/react/24/outline';

export default function Home() {
  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero Section */}
      <div className="text-center py-16">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Добро пожаловать в <span className="text-blue-600">АвтоГуру</span> 🚗
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          Платформа для обмена опытом ремонта автомобилей с аналитикой 
          и ИИ-прогнозированием поломок
        </p>
        <div className="flex gap-4 justify-center">
          <Link to="/posts" className="btn btn-primary text-lg">
            Смотреть посты
          </Link>
          <Link to="/register" className="btn btn-secondary text-lg">
            Зарегистрироваться
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="grid md:grid-cols-3 gap-8 mb-16">
        <div className="card card-hover text-center">
          <WrenchScrewdriverIcon className="h-12 w-12 text-blue-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">База знаний</h3>
          <p className="text-gray-600">
            Краудсорсинговая коллекция гайдов по ремонту от реальных автовладельцев
          </p>
        </div>

        <div className="card card-hover text-center">
          <ChartBarIcon className="h-12 w-12 text-blue-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Аналитика</h3>
          <p className="text-gray-600">
            Статистика поломок по маркам и моделям автомобилей
          </p>
        </div>

        <div className="card card-hover text-center">
          <SparklesIcon className="h-12 w-12 text-blue-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">ИИ-прогноз</h3>
          <p className="text-gray-600">
            Машинное обучение для предсказания возможных проблем
          </p>
        </div>
      </div>

      {/* CTA */}
      <div className="card bg-gradient-to-r from-blue-600 to-blue-700 text-white text-center">
        <h2 className="text-3xl font-bold mb-4">Начните прямо сейчас</h2>
        <p className="text-lg mb-6 opacity-90">
          Присоединяйтесь к сообществу автолюбителей и делитесь опытом
        </p>
        <Link to="/register" className="btn bg-white text-blue-600 hover:bg-blue-50">
          Создать аккаунт
        </Link>
      </div>
    </div>
  );
}
