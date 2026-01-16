# Инструкция по развертыванию

## Быстрый старт

### 1. Установка зависимостей

```bash
npm install
```

### 2. Настройка базы данных

Создайте PostgreSQL базу данных и настройте `.env` файл:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/driver_training?schema=public"
NEXTAUTH_SECRET="сгенерируйте-случайную-строку-здесь"
NEXTAUTH_URL="http://localhost:3000"
APP_BASE_URL="http://localhost:3000"
VIDEO_URL="https://example.com/your-video.mp4"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="secure-password-here"
```

**Важно**: Для продакшена используйте сильный `NEXTAUTH_SECRET`. Можно сгенерировать командой:
```bash
openssl rand -base64 32
```

### 3. Инициализация базы данных

```bash
# Применить схему базы данных
npx prisma db push

# Заполнить начальными данными (30 вопросов + admin пользователь)
npm run db:seed
```

### 4. Запуск приложения

```bash
# Режим разработки
npm run dev

# Или для продакшена
npm run build
npm start
```

## Настройка видео

1. Загрузите обучающее видео на хостинг (YouTube, Vimeo, или ваш сервер)
2. Укажите URL в переменной окружения `VIDEO_URL`
3. Или поместите видео в `public/` и укажите относительный путь

## Настройка для продакшена

### Переменные окружения для продакшена

```env
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="strong-random-secret"
NEXTAUTH_URL="https://yourdomain.com"
APP_BASE_URL="https://yourdomain.com"
VIDEO_URL="https://yourdomain.com/video.mp4"
ADMIN_EMAIL="admin@yourdomain.com"
ADMIN_PASSWORD="very-secure-password"
```

### Рекомендации

1. **База данных**: Используйте управляемый PostgreSQL (например, Supabase, AWS RDS)
2. **Хостинг**: Vercel, Netlify, или собственный сервер
3. **Хранилище PDF**: Для продакшена рассмотрите S3-совместимое хранилище вместо локальной файловой системы
4. **Безопасность**: 
   - Используйте HTTPS
   - Настройте rate limiting
   - Регулярно обновляйте зависимости

### Миграции базы данных

Для продакшена используйте миграции Prisma вместо `db push`:

```bash
npx prisma migrate dev --name init
npx prisma migrate deploy
```

## Структура директорий

```
public/
  certificates/     # PDF сертификаты (создается автоматически)
```

Убедитесь, что директория `public/certificates` существует и доступна для записи.

## Troubleshooting

### Ошибка подключения к БД
- Проверьте `DATABASE_URL`
- Убедитесь, что PostgreSQL запущен
- Проверьте права доступа пользователя БД

### Ошибка генерации PDF
- Убедитесь, что директория `public/certificates` существует
- Проверьте права на запись

### Ошибка аутентификации
- Проверьте `NEXTAUTH_SECRET` и `NEXTAUTH_URL`
- Убедитесь, что они совпадают в `.env` и на сервере

### Видео не загружается
- Проверьте `VIDEO_URL` или `NEXT_PUBLIC_VIDEO_URL`
- Убедитесь, что видео доступно по указанному URL
- Проверьте CORS настройки, если видео на другом домене
