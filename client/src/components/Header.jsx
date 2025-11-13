import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { 
  HomeIcon, 
  DocumentTextIcon, 
  ChartBarIcon, 
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  Cog6ToothIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

export default function Header() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <Link to="/" className="text-2xl font-bold hover:text-blue-100 transition-colors">
            🚗 АвтоГуру
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-6">
            <Link 
              to="/" 
              className="flex items-center gap-2 hover:text-blue-100 transition-colors"
            >
              <HomeIcon className="h-5 w-5" />
              <span className="hidden md:inline">Главная</span>
            </Link>
            
            <Link 
              to="/posts" 
              className="flex items-center gap-2 hover:text-blue-100 transition-colors"
            >
              <DocumentTextIcon className="h-5 w-5" />
              <span className="hidden md:inline">Посты</span>
            </Link>
            
            <Link 
              to="/analytics" 
              className="flex items-center gap-2 hover:text-blue-100 transition-colors"
            >
              <ChartBarIcon className="h-5 w-5" />
              <span className="hidden md:inline">Аналитика</span>
            </Link>
            
            <Link 
              to="/ai-diagnosis" 
              className="flex items-center gap-2 hover:text-blue-100 transition-colors"
            >
              <SparklesIcon className="h-5 w-5" />
              <span className="hidden md:inline">ИИ Диагностика</span>
            </Link>

            {user ? (
              <>
                {isAdmin() && (
                  <Link 
                    to="/admin" 
                    className="flex items-center gap-2 hover:text-blue-100 transition-colors"
                  >
                    <Cog6ToothIcon className="h-5 w-5" />
                    <span className="hidden md:inline">Админ</span>
                  </Link>
                )}
                
                <Link 
                  to="/profile" 
                  className="flex items-center gap-2 hover:text-blue-100 transition-colors"
                >
                  <UserCircleIcon className="h-5 w-5" />
                  <span className="hidden md:inline">{user.name}</span>
                </Link>
                
                <button 
                  onClick={handleLogout}
                  className="flex items-center gap-2 hover:text-blue-100 transition-colors"
                >
                  <ArrowRightOnRectangleIcon className="h-5 w-5" />
                  <span className="hidden md:inline">Выйти</span>
                </button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  className="btn btn-secondary text-sm"
                >
                  Вход
                </Link>
                <Link 
                  to="/register" 
                  className="btn bg-white text-blue-600 hover:bg-blue-50 text-sm"
                >
                  Регистрация
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
