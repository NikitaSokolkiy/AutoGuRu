import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Loader, Card, Button, Alert } from './ui/index.js';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();

  // Показываем loader пока загружаются данные пользователя
  if (loading) {
    return <Loader size="lg" text="Загрузка..." fullScreen />;
  }

  // Если пользователь не авторизован - редирект на login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Если требуется админ, а пользователь не админ
  if (adminOnly && user.role !== 'ADMIN') {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl mt-16">
        <Card padding="lg">
          <div className="text-center">
            <Alert type="error" title="Доступ запрещён">
              У вас недостаточно прав для просмотра этой страницы. 
              Требуется роль администратора.
            </Alert>
            
            <div className="mt-6">
              <Button 
                variant="primary"
                onClick={() => window.history.back()}
              >
                Вернуться назад
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return children;
}

