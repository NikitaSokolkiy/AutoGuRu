import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-800 text-white mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* О проекте */}
          <div>
            <h3 className="text-lg font-semibold mb-4">О проекте</h3>
            <p className="text-gray-300 text-sm">
              АвтоГуру — платформа для обмена опытом ремонта автомобилей 
              с аналитикой и ИИ-прогнозированием поломок.
            </p>
          </div>

          {/* Навигация */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Навигация</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="text-gray-300 hover:text-white transition-colors">
                  Главная
                </Link>
              </li>
              <li>
                <Link to="/posts" className="text-gray-300 hover:text-white transition-colors">
                  Посты
                </Link>
              </li>
              <li>
                <Link to="/analytics" className="text-gray-300 hover:text-white transition-colors">
                  Аналитика
                </Link>
              </li>
            </ul>
          </div>

          {/* Контакты */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Контакты</h3>
            <p className="text-gray-300 text-sm">
              Email: support@autoguru.ru
            </p>
            <p className="text-gray-300 text-sm mt-2">
              © 2024 АвтоГуру Team. Все права защищены.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
