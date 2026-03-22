# Najot Ta'lim — Admin Panel

NestJS backendi uchun to'liq React ERP frontend.

## O'rnatish

```bash
npm install
npm run dev
```

## Talablar

- Node.js 18+
- Backend `http://localhost:3001` da ishlab turishi kerak

## Loyiha tuzilmasi

```
src/
├── api/
│   ├── index.js          # Axios instance (token interceptor)
│   └── services.js       # Barcha API chaqiruvlar
├── components/
│   ├── layout/
│   │   ├── AppLayout.jsx   # Asosiy layout (sidebar + main)
│   │   └── Sidebar.jsx     # Navigatsiya sidebar
│   └── ui/
│       └── index.jsx       # Button, Table, Modal, Badge, ...
├── context/
│   └── AuthContext.jsx   # Auth holati (login/logout/token)
├── pages/
│   ├── Login.jsx
│   ├── Dashboard.jsx
│   ├── Users.jsx
│   ├── Teachers.jsx
│   ├── Students.jsx
│   ├── Courses.jsx
│   ├── Rooms.jsx
│   ├── Groups.jsx
│   ├── Lessons.jsx
│   ├── Homework.jsx
│   └── Attendance.jsx
├── App.jsx               # Router va route guarding
└── main.jsx
```

## Sahifalar

| Sahifa          | URL           | Funksiya                          |
|-----------------|---------------|-----------------------------------|
| Login           | /login        | Admin tizimga kirish              |
| Dashboard       | /             | Umumiy statistika                 |
| Foydalanuvchilar| /users        | CRUD + rasm yuklash               |
| O'qituvchilar   | /teachers     | CRUD + tajriba                    |
| O'quvchilar     | /students     | CRUD + qidiruv                    |
| Kurslar         | /courses      | CRUD + narx/daraja                |
| Xonalar         | /rooms        | CRUD                              |
| Guruhlar        | /groups       | CRUD + hafta kunlari + o'quvchilar|
| Darslar         | /lessons      | Guruh bo'yicha CRUD               |
| Uy ishlari      | /homework     | Guruh + dars bo'yicha CRUD        |
| Davomat         | /attendance   | Dars bo'yicha davomat             |

## Backend sozlamasi

Backend CORS `http://localhost:3000` ga ruxsat berishi kerak (allaqachon sozlangan).

Vite proxy `/api` → `http://localhost:3001` ga yo'naltiradi.
