import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/axios.js';
import toast from 'react-hot-toast';
import { Button, Card, Input } from '../components/ui/index.js';
import { EnvelopeIcon, LockClosedIcon } from '@heroicons/react/24/outline';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user } = response.data.data;
      
      login(token, user);
      toast.success(`Добро пожаловать, ${user.name}!`);
      navigate('/');
    } catch (err) {
      // Ошибки уже обработаны в axios interceptor
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16">
      <Card padding="lg">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-textDark">Вход в систему</h2>
          <p className="text-gray-600 mt-2">Войдите, чтобы продолжить</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="example@email.com"
            leftIcon={<EnvelopeIcon className="h-5 w-5 text-gray-400" />}
          />

          <Input
            label="Пароль"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
            leftIcon={<LockClosedIcon className="h-5 w-5 text-gray-400" />}
          />

          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={loading}
          >
            Войти
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Нет аккаунта?{' '}
            <Link 
              to="/register" 
              className="text-primary hover:text-primary-700 font-medium transition-colors"
            >
              Зарегистрироваться
            </Link>
          </p>
        </div>

        {/* Тестовые учетные данные (только для dev) */}
        {import.meta.env.DEV && (
          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-xs font-semibold text-yellow-800 mb-2">Тестовые учетные данные:</p>
            <p className="text-xs text-yellow-700">
              <strong>Admin:</strong> admin@autoguru.ru / password123<br />
              <strong>User:</strong> ivan.mechanikov@gmail.com / password123
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}

