/**
 * Middleware для обработки несуществующих маршрутов (404)
 */

/**
 * Обработчик для маршрутов, которые не найдены
 * @param {Request} req - Express request
 * @param {Response} res - Express response
 * @param {Function} next - Express next
 */
export const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    timestamp: new Date().toISOString(),
  });
};

export default notFound;

