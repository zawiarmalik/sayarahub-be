# SayaraHub Backend API

Production-ready MVP backend for a car marketplace built with Node.js, Express, MongoDB, Mongoose, JWT auth, bcrypt, multer upload, and Zod validation.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Seed demo data:

```bash
npm run seed
```

## API Response Format

All endpoints return:

- Success:
  - `success: true`
  - `data`
  - `message` (optional)
- Error:
  - `success: false`
  - `error: { code, message, details? }`

## Auth Flow

1. Register: `POST /auth/register`
2. Login: `POST /auth/login`
3. Use `Authorization: Bearer <accessToken>` for protected routes
4. Refresh short-lived access token with `POST /auth/refresh`
5. Logout and invalidate refresh token via `POST /auth/logout`

## Upload Flow

- Car images: `POST /upload/images` (`images` multipart field)
- Avatar: `POST /users/upload-avatar` (`avatar` multipart field)
- Uses Cloudinary when configured, otherwise local files under `uploads/`

## Protected Routes

- `/cars` create/update/delete
- `/cars/favorites`
- `/cars/:carId/favorite`
- `/upload/images`
- `/users/profile`
- `/users/upload-avatar`

## Pagination Format

```json
{
  "page": 1,
  "limit": 12,
  "total": 100,
  "totalPages": 9,
  "hasNextPage": true,
  "hasPrevPage": false
}
```

Default: `page=1`, `limit=12`, max limit `50`.

## Main Routes

- Auth: `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/verify-email`, `/auth/forgot-password`, `/auth/reset-password`
- Cars: `/cars`, `/cars/:carId`, `/cars/user/:userId`, `/cars/favorites`, `/cars/:carId/favorite`
- Search: `/search/cars`, `/search/filters`, `/search/makes`, `/search/models`
- Upload: `/upload/images`
- Users: `/users/profile`, `/users/upload-avatar`, `/users/:userId/public`
- Contact: `/contact/seller`, `/contact/test-drive`
