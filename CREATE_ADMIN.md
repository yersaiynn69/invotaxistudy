# Создание администратора

## Способ 1: Через скрипт (рекомендуется)

После настройки базы данных выполните:

```bash
npm run create-admin
```

Это создаст администратора:
- **Email:** admin
- **Пароль:** admin
- **Роль:** ADMIN

## Способ 2: Через API endpoint

После запуска сервера выполните:

```bash
curl -X POST http://localhost:3000/api/admin/create \
  -H "Content-Type: application/json" \
  -d '{"email":"admin","password":"admin","fullName":"Администратор"}'
```

Или откройте в браузере (после запуска сервера):
```
http://localhost:3000/api/admin/create
```
(но это не сработает, так как нужен POST запрос)

## Способ 3: Через seed скрипт

Измените `.env` файл:
```env
ADMIN_EMAIL=admin
ADMIN_PASSWORD=admin
```

Затем выполните:
```bash
npm run db:seed
```

## Важно

Перед созданием администратора убедитесь, что:
1. База данных настроена (DATABASE_URL в .env)
2. Схема применена: `npx prisma db push`
3. Prisma Client сгенерирован: `npx prisma generate`
