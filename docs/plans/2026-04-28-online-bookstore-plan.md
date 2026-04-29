# Online Bookstore System - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a full-stack online bookstore with browsing, searching, shopping cart, mock payment, user auth, and admin management.

**Architecture:** Monorepo with FastAPI layered backend (routers→services→repositories→models) and React SPA frontend (pages→components→hooks→api). Docker Compose orchestrates Nginx, FastAPI, and PostgreSQL.

**Tech Stack:** FastAPI, SQLAlchemy, Alembic, PostgreSQL, React 18, TanStack Query v5, Ant Design 5, Axios, Docker Compose

---

## Phase 1: Project Scaffolding

### Task 1: Create docker-compose.yml and Dockerfiles

**Files:**
- Create: `docker-compose.yml`
- Create: `backend/Dockerfile`
- Create: `frontend/Dockerfile`
- Create: `nginx.conf`

**dependencies:** []

**Step 1: Create docker-compose.yml**

Create `/workspace/docker-compose.yml` with three services:
- `db`: PostgreSQL 16 image, port 5432, env vars for POSTGRES_USER/PASSWORD/DB, volume for persistent data
- `backend`: builds from `./backend`, port 8000, depends on db, env vars for DATABASE_URL, JWT_SECRET, UPLOAD_DIR
- `frontend`: builds from `./frontend`, port 80, depends on backend

```yaml
version: '3.8'
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_USER: bookstore
      POSTGRES_PASSWORD: bookstore
      POSTGRES_DB: bookstore
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    depends_on:
      - db
    environment:
      DATABASE_URL: postgresql+asyncpg://bookstore:bookstore@db:5432/bookstore
      JWT_SECRET: dev-secret-change-in-production
      UPLOAD_DIR: /app/uploads
    volumes:
      - ./backend:/app
      - uploads:/app/uploads
  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
volumes:
  pgdata:
  uploads:
```

**Step 2: Create backend/Dockerfile**

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN mkdir -p uploads
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
```

**Step 3: Create frontend/Dockerfile**

Multi-stage build:
- Stage 1: node:20-slim, copy package.json, npm ci, copy src, npm run build
- Stage 2: nginx:alpine, copy build output to /usr/share/nginx/html, copy nginx.conf

**Step 4: Create nginx.conf**

```nginx
server {
    listen 80;
    location /api/ { proxy_pass http://backend:8000; }
    location /uploads/ { proxy_pass http://backend:8000; }
    location / { root /usr/share/nginx/html; try_files $uri /index.html; }
}
```

**Step 5: Commit**

```bash
git add docker-compose.yml backend/Dockerfile frontend/Dockerfile nginx.conf
git commit -m "chore: add docker-compose and Dockerfiles"
```

---

### Task 2: Initialize backend Python project

**Files:**
- Create: `backend/requirements.txt`
- Create: `backend/app/__init__.py`
- Create: `backend/app/main.py`
- Create: `backend/app/config.py`

**dependencies:** ["Create docker-compose.yml and Dockerfiles"]

**Step 1: Write requirements.txt**

```
fastapi==0.115.0
uvicorn[standard]==0.30.0
sqlalchemy[asyncio]==2.0.35
asyncpg==0.29.0
alembic==1.13.0
pydantic==2.9.0
pydantic-settings==2.5.0
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.12
aiofiles==24.1.0
```

**Step 2: Create backend/app/config.py**

```python
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://bookstore:bookstore@localhost:5432/bookstore"
    jwt_secret: str = "dev-secret-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60 * 24  # 24 hours
    upload_dir: str = "./uploads"

    class Config:
        env_file = ".env"

settings = Settings()
```

**Step 3: Create backend/app/main.py**

Minimal FastAPI app with CORS middleware:

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Online Bookstore API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
async def health():
    return {"status": "ok"}
```

**Step 4: Commit**

```bash
git add backend/
git commit -m "chore: initialize FastAPI backend"
```

---

### Task 3: Initialize React frontend with Vite

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/vite.config.ts`
- Create: `frontend/tsconfig.json`
- Create: `frontend/index.html`
- Create: `frontend/src/main.tsx`
- Create: `frontend/src/App.tsx`

**dependencies:** ["Create docker-compose.yml and Dockerfiles"]

**Step 1: Create frontend/package.json**

```json
{
  "name": "bookstore-frontend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-router-dom": "^6.26.0",
    "antd": "^5.21.0",
    "@ant-design/icons": "^5.4.0",
    "@tanstack/react-query": "^5.56.0",
    "axios": "^1.7.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.0",
    "typescript": "^5.5.0",
    "vite": "^5.4.0"
  }
}
```

**Step 2: Create frontend/vite.config.ts**

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: { '/api': 'http://localhost:8000' },
  },
});
```

**Step 3: Create frontend/src/main.tsx**

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
```

**Step 4: Create frontend/src/App.tsx** — placeholder with Routes setup and Layout wrapper.

**Step 5: Create index.html** — standard Vite HTML entry with `<div id="root">`.

**Step 6: Commit**

---

## Phase 2: Database Models & Migrations

### Task 4: Create SQLAlchemy models

**Files:**
- Create: `backend/app/models/__init__.py`
- Create: `backend/app/models/base.py`
- Create: `backend/app/models/user.py`
- Create: `backend/app/models/category.py`
- Create: `backend/app/models/book.py`
- Create: `backend/app/models/cart_item.py`
- Create: `backend/app/models/order.py`
- Create: `backend/app/models/order_item.py`
- Create: `backend/app/models/payment.py`

**dependencies:** ["Initialize backend Python project"]

**Step 1: Create base model** with UUID or integer PK, created_at, updated_at mixin.

```python
# backend/app/models/base.py
from sqlalchemy import Column, Integer, DateTime, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from datetime import datetime

class Base(DeclarativeBase):
    pass

class TimestampMixin:
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())
```

**Step 2: Create User model** with username, email, password_hash, role enum.

```python
# backend/app/models/user.py
import enum
from sqlalchemy import String, Enum, Column
from sqlalchemy.orm import Mapped, mapped_column
from .base import Base, TimestampMixin

class UserRole(str, enum.Enum):
    user = "user"
    admin = "admin"

class User(Base, TimestampMixin):
    __tablename__ = "users"
    username: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    email: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[UserRole] = mapped_column(Enum(UserRole), default=UserRole.user, nullable=False)
```

**Step 3: Create Category, Book, CartItem, Order, OrderItem, Payment models** following the design schema. Define all relationships (Category.books, Book.category, CartItem.user/Book, Order.user/items, OrderItem.book/order, Payment.order).

**Step 4: Create `backend/app/models/__init__.py`** that imports all models for Alembic auto-detection.

**Step 5: Commit**

---

### Task 5: Setup Alembic and create initial migration

**Files:**
- Create: `backend/alembic/` (via `alembic init`)
- Modify: `backend/alembic/env.py`
- Modify: `backend/alembic.ini`

**dependencies:** ["Create SQLAlchemy models"]

**Step 1: Run `alembic init alembic`** inside the backend directory to generate scaffold.

**Step 2: Update `backend/alembic/env.py`** to use async engine and import all models from `app.models`.

```python
from app.config import settings
from app.models.base import Base
from app.models import *  # noqa: F401,F403 - import all models for autogenerate

target_metadata = Base.metadata
config.set_main_option("sqlalchemy.url", settings.database_url.replace("+asyncpg", ""))
```

**Step 3: Update `backend/alembic.ini`** — remove hardcoded `sqlalchemy.url` (use env.py override).

**Step 4: Generate and verify migration works** by running `alembic revision --autogenerate -m "initial"` and `alembic upgrade head`.

**Step 5: Commit**

---

### Task 6: Create database session dependency

**Files:**
- Create: `backend/app/database.py`

**dependencies:** ["Setup Alembic and create initial migration"]

**Step 1: Create `backend/app/database.py`** with async engine, async session factory, and `get_db` FastAPI dependency.

```python
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from app.config import settings

engine = create_async_engine(settings.database_url, echo=False)
async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

async def get_db():
    async with async_session() as session:
        yield session
```

**Step 2: Commit**

---

## Phase 3: Auth System

### Task 7: Create auth schemas and password utils

**Files:**
- Create: `backend/app/schemas/__init__.py`
- Create: `backend/app/schemas/auth.py`
- Create: `backend/app/utils/__init__.py`
- Create: `backend/app/utils/security.py`

**dependencies:** ["Create database session dependency"]

**Step 1: Create auth Pydantic schemas**

```python
# backend/app/schemas/auth.py
from pydantic import BaseModel, EmailStr

class UserRegister(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    role: str
    class Config: from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
```

**Step 2: Create security utils** — `hash_password()`, `verify_password()`, `create_access_token()`, `decode_access_token()`.

```python
# backend/app/utils/security.py
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta
from app.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=settings.jwt_expire_minutes)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.jwt_secret, algorithm=settings.jwt_algorithm)

def decode_access_token(token: str) -> dict | None:
    try:
        return jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
    except JWTError:
        return None
```

**Step 3: Commit**

---

### Task 8: Create auth service and repository

**Files:**
- Create: `backend/app/repositories/__init__.py`
- Create: `backend/app/repositories/user_repo.py`
- Create: `backend/app/services/__init__.py`
- Create: `backend/app/services/auth_service.py`

**dependencies:** ["Create auth schemas and password utils"]

**Step 1: Create UserRepository**

```python
# backend/app/repositories/user_repo.py
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User

class UserRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_email(self, email: str) -> User | None:
        result = await self.db.execute(select(User).where(User.email == email))
        return result.scalar_one_or_none()

    async def get_by_id(self, user_id: int) -> User | None:
        result = await self.db.execute(select(User).where(User.id == user_id))
        return result.scalar_one_or_none()

    async def create(self, username: str, email: str, password_hash: str) -> User:
        user = User(username=username, email=email, password_hash=password_hash)
        self.db.add(user)
        await self.db.commit()
        await self.db.refresh(user)
        return user
```

**Step 2: Create AuthService**

```python
# backend/app/services/auth_service.py
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.repositories.user_repo import UserRepository
from app.schemas.auth import UserRegister, UserLogin
from app.utils.security import hash_password, verify_password, create_access_token

class AuthService:
    def __init__(self, db: AsyncSession):
        self.repo = UserRepository(db)

    async def register(self, data: UserRegister):
        existing = await self.repo.get_by_email(data.email)
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
        user = await self.repo.create(data.username, data.email, hash_password(data.password))
        token = create_access_token({"sub": str(user.id), "role": user.role})
        return {"access_token": token, "user": user}

    async def login(self, data: UserLogin):
        user = await self.repo.get_by_email(data.email)
        if not user or not verify_password(data.password, user.password_hash):
            raise HTTPException(status_code=401, detail="Invalid email or password")
        token = create_access_token({"sub": str(user.id), "role": user.role})
        return {"access_token": token, "user": user}
```

**Step 3: Commit**

---

### Task 9: Create JWT middleware and auth router

**Files:**
- Create: `backend/app/middleware/__init__.py`
- Create: `backend/app/middleware/auth.py`
- Create: `backend/app/routers/__init__.py`
- Create: `backend/app/routers/auth.py`

**dependencies:** ["Create auth service and repository"]

**Step 1: Create JWT dependency in middleware**

```python
# backend/app/middleware/auth.py
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.utils.security import decode_access_token
from app.repositories.user_repo import UserRepository

security = HTTPBearer()

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
):
    payload = decode_access_token(credentials.credentials)
    if payload is None:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    user_repo = UserRepository(db)
    user = await user_repo.get_by_id(int(payload["sub"]))
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

async def get_admin_user(current_user = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user
```

**Step 2: Create auth router** with POST `/api/auth/register`, POST `/api/auth/login`, GET `/api/auth/me`.

**Step 3: Register router in `backend/app/main.py`.**

**Step 4: Commit**

---

### Task 10: Create frontend auth pages and API client

**Files:**
- Create: `frontend/src/api/client.ts`
- Create: `frontend/src/api/auth.ts`
- Create: `frontend/src/stores/auth.ts`
- Create: `frontend/src/pages/LoginPage.tsx`
- Create: `frontend/src/pages/RegisterPage.tsx`

**dependencies:** ["Initialize React frontend with Vite"]

**Step 1: Create Axios client with interceptor**

```typescript
// frontend/src/api/client.ts
import axios from 'axios';

const client = axios.create({ baseURL: '/api' });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default client;
```

**Step 2: Create auth API functions** (`login`, `register`, `getMe`).

**Step 3: Create auth store (context)** to hold current user state, `login()`, `logout()`, `isAuthenticated`, `isAdmin`.

**Step 4: Create LoginPage** — Ant Design Form with email + password fields, POST login, store token in localStorage, redirect to `/`.

**Step 5: Create RegisterPage** — Ant Design Form with username + email + password + confirm password fields, POST register, store token, redirect.

**Step 6: Add routes for `/login` and `/register` in App.tsx.**

**Step 7: Commit**

---

### Task 11: Setup protected routes on frontend

**Files:**
- Create: `frontend/src/components/ProtectedRoute.tsx`
- Modify: `frontend/src/App.tsx`

**dependencies:** ["Create frontend auth pages and API client"]

**Step 1: Create ProtectedRoute component** — checks auth store, redirects to /login if not authenticated. Optionally checks `isAdmin` for admin routes.

**Step 2: Update App.tsx** — wrap cart, orders, checkout, admin routes with ProtectedRoute.

**Step 3: Commit**

---

## Phase 4: Book Catalog

### Task 12: Create book and category schemas

**Files:**
- Create: `backend/app/schemas/book.py`
- Create: `backend/app/schemas/category.py`

**dependencies:** ["Create database session dependency"]

**Step 1: Create Category schemas** — `CategoryCreate`, `CategoryResponse`.

**Step 2: Create Book schemas** — `BookCreate`, `BookUpdate`, `BookResponse` (includes category name), `BookListResponse` (paginated).

**Step 3: Commit**

---

### Task 13: Create book and category repositories

**Files:**
- Create: `backend/app/repositories/book_repo.py`
- Create: `backend/app/repositories/category_repo.py`

**dependencies:** ["Create book and category schemas"]

**Step 1: Create CategoryRepository** — `get_all()`, `get_by_id()`, `create()`, `update()`, `delete()`.

**Step 2: Create BookRepository** — `get_all()` with pagination (`limit`/`offset`), keyword search (`title.ilike` or `author.ilike`), `category_id` filter; `get_by_id()`; `create()`; `update()`; `delete()`; `get_total_count()`.

**Step 3: Commit**

---

### Task 14: Create book and category services

**Files:**
- Create: `backend/app/services/book_service.py`
- Create: `backend/app/services/category_service.py`

**dependencies:** ["Create book and category repositories"]

Integrate business logic: stock validation, ISBN uniqueness check, prevent deleting categories that have books.

**Step 1: Create CategoryService** — thin wrapper over CategoryRepository with validation.

**Step 2: Create BookService** — wraps BookRepository, adds file upload handling for cover images (save to `uploads/` directory with UUID filename).

**Step 3: Commit**

---

### Task 15: Create public book and category routers

**Files:**
- Create: `backend/app/routers/books.py`
- Create: `backend/app/routers/categories.py`
- Modify: `backend/app/main.py`

**dependencies:** ["Create book and category services"]

**Step 1: Create `backend/app/routers/categories.py`** — `GET /api/categories` returning all categories.

**Step 2: Create `backend/app/routers/books.py`** — `GET /api/books` with query params `keyword`, `category_id`, `page`, `size`; `GET /api/books/{id}` returning book with category info.

**Step 3: Register both routers in `main.py`.**

**Step 4: Commit**

---

### Task 16: Create frontend home page with book catalog

**Files:**
- Create: `frontend/src/api/books.ts`
- Create: `frontend/src/api/categories.ts`
- Create: `frontend/src/pages/HomePage.tsx`
- Create: `frontend/src/components/BookCard.tsx`
- Create: `frontend/src/components/BookSearch.tsx`

**dependencies:** ["Create frontend auth pages and API client", "Create public book and category routers"]

**Step 1: Create books API** — `getBooks(params)`, `getBook(id)` using TanStack Query keys.

**Step 2: Create categories API** — `getCategories()`.

**Step 3: Create BookCard component** — Ant Design Card with cover image, title, author, price, "Add to Cart" button (disabled if not logged in).

**Step 4: Create BookSearch component** — Ant Design Input.Search + Select for category filter.

**Step 5: Create HomePage** — Layout with BookSearch, Ant Design Row/Col grid of BookCards, useInfiniteQuery for infinite scroll pagination, Spin for loading, Empty for no results.

**Step 6: Add route for `/` in App.tsx.**

**Step 7: Commit**

---

### Task 17: Create book detail page

**Files:**
- Create: `frontend/src/pages/BookDetailPage.tsx`

**dependencies:** ["Create frontend home page with book catalog"]

**Step 1: Create BookDetailPage** — fetch book by ID via `useQuery`, display cover image, title, author, ISBN, price, stock, category, description. "Add to Cart" button with quantity selector. Loading state with Spin, error state with Result.

**Step 2: Add route for `/books/:id` in App.tsx.**

**Step 3: Commit**

---

## Phase 5: Shopping Cart

### Task 18: Create cart repository and service

**Files:**
- Create: `backend/app/repositories/cart_repo.py`
- Create: `backend/app/services/cart_service.py`
- Create: `backend/app/schemas/cart.py`

**dependencies:** ["Create book and category repositories"]

**Step 1: Create CartItem schemas** — `CartItemCreate`, `CartItemUpdate`, `CartItemResponse` (with nested book title, author, price, cover_image).

**Step 2: Create CartRepository** — `get_items(user_id)`, `get_item(item_id)`, `add_item(user_id, book_id, quantity)` (upsert: if item already exists, increment quantity), `update_quantity(item_id, quantity)`, `remove_item(item_id)`, `clear_cart(user_id)`.

**Step 3: Create CartService** — validates book exists, validates stock availability before adding.

**Step 4: Commit**

---

### Task 19: Create cart router

**Files:**
- Create: `backend/app/routers/cart.py`
- Modify: `backend/app/main.py`

**dependencies:** ["Create cart repository and service", "Create JWT middleware and auth router"]

**Step 1: Create cart router** — all routes require `get_current_user` dependency:
- `GET /api/cart` → returns all cart items with book details
- `POST /api/cart` → `{book_id, quantity}`, returns created item
- `PUT /api/cart/{item_id}` → `{quantity}`, returns updated item
- `DELETE /api/cart/{item_id}` → removes item
- `DELETE /api/cart` → clears all items for current user

**Step 2: Register router in `main.py`.** Prefix: `/api/cart`.

**Step 3: Commit**

---

### Task 20: Create frontend cart functionality

**Files:**
- Create: `frontend/src/api/cart.ts`
- Create: `frontend/src/pages/CartPage.tsx`
- Create: `frontend/src/components/CartDrawer.tsx`
- Create: `frontend/src/components/QuantityInput.tsx`

**dependencies:** ["Create frontend home page with book catalog", "Create cart router"]

**Step 1: Create cart API** — `getCart()`, `addToCart(book_id, quantity)`, `updateCartItem(item_id, quantity)`, `removeCartItem(item_id)`, `clearCart()`. All use TanStack Query mutations with `onSuccess` to invalidate `['cart']` query.

**Step 2: Create QuantityInput** — small component with minus/plus buttons and number display, min=1, max=stock.

**Step 3: Create CartPage** — table with columns: cover image, title, unit price, quantity (QuantityInput), subtotal, delete button. Bottom: total price and "Proceed to Checkout" button.

**Step 4: Create CartDrawer** — Ant Design Drawer, slides from right, shows mini cart summary. Triggered by cart icon in header.

**Step 5: Add route for `/cart` (protected) in App.tsx.**

**Step 6: Update Layout header** to show cart icon with item count badge.

**Step 7: Commit**

---

## Phase 6: Orders & Payment

### Task 21: Create order and payment services

**Files:**
- Create: `backend/app/repositories/order_repo.py`
- Create: `backend/app/repositories/payment_repo.py`
- Create: `backend/app/services/order_service.py`
- Create: `backend/app/services/payment_service.py`
- Create: `backend/app/schemas/order.py`
- Create: `backend/app/schemas/payment.py`

**dependencies:** ["Create cart repository and service"]

**Step 1: Create Order and Payment schemas** — `OrderCreate` (items list, payment_method, shipping_address), `OrderResponse` (with nested items and payment), `PaymentResponse`.

**Step 2: Create OrderRepository** — `create()`, `get_by_user()`, `get_by_id()`, `get_all()` (admin), `update_status()`.

**Step 3: Create PaymentRepository** — `create()`, `get_by_order_id()`, `update_status()`.

**Step 4: Create OrderService** — `create_order()`: validates cart not empty, checks stock, calculates total, creates order + order_items, decrements stock, clears cart. Everything in a transaction.

**Step 5: Create PaymentService (Mock)** — `process_payment(order_id, method)`: verifies order belongs to user, verifies status is pending_payment, simulates 1-3s delay, 90% success rate. On success: update payment + order status. On failure: record failed payment, order stays pending.

**Step 6: Commit**

---

### Task 22: Create order and payment routers

**Files:**
- Create: `backend/app/routers/orders.py`
- Create: `backend/app/routers/payment.py`
- Modify: `backend/app/main.py`

**dependencies:** ["Create order and payment services", "Create JWT middleware and auth router"]

**Step 1: Create orders router** — protected by `get_current_user`:
- `POST /api/orders` — create order from cart
- `GET /api/orders` — list user's orders (paginated)
- `GET /api/orders/{id}` — order detail (must belong to user)

**Step 2: Create payment router** — protected:
- `POST /api/orders/{id}/pay` — trigger mock payment for order

**Step 3: Register routers in `main.py`.**

**Step 4: Commit**

---

### Task 23: Create frontend checkout and order pages

**Files:**
- Create: `frontend/src/api/orders.ts`
- Create: `frontend/src/api/payment.ts`
- Create: `frontend/src/pages/CheckoutPage.tsx`
- Create: `frontend/src/pages/OrderListPage.tsx`
- Create: `frontend/src/pages/OrderDetailPage.tsx`
- Create: `frontend/src/components/PaymentMethod.tsx`

**dependencies:** ["Create frontend cart functionality", "Create order and payment routers"]

**Step 1: Create orders API** and payment API functions.

**Step 2: Create CheckoutPage** — order summary (items from cart), shipping address form, payment method selector (Alipay/WeChat radio group using PaymentMethod component), "Place Order" button. On success, redirect to payment page or show payment modal.

**Step 3: Create PaymentMethod component** — Ant Design Radio.Group with Alipay and WeChat icons/labels.

**Step 4: Create OrderListPage** — Ant Design Table with columns: order ID, date, total, status (with Tag colors), payment method, "View Detail" action.

**Step 5: Create OrderDetailPage** — order info, item list, payment status with "Pay Now" button if pending_payment. Payment result display (Success with CheckCircle green icon / Failed with CloseCircle red icon).

**Step 6: Add routes** for `/checkout`, `/orders`, `/orders/:id` (all protected).

**Step 7: Commit**

---

## Phase 7: Admin Dashboard

### Task 24: Create admin routers

**Files:**
- Create: `backend/app/routers/admin.py`
- Modify: `backend/app/main.py`

**dependencies:** ["Create book and category services", "Create order and payment services", "Create JWT middleware and auth router"]

**Step 1: Create admin router** — all routes require `get_admin_user` dependency:
- `POST /api/admin/books` — add book with cover image upload
- `PUT /api/admin/books/{id}` — update book (partial update)
- `DELETE /api/admin/books/{id}` — delete book
- `POST /api/admin/categories` — add category
- `PUT /api/admin/categories/{id}` — update category
- `DELETE /api/admin/categories/{id}` — delete category (prevent if books exist)
- `GET /api/admin/orders` — all orders (paginated)
- `PUT /api/admin/orders/{id}/status` — update order status

**Step 2: Register router in `main.py`** with prefix `/api/admin`.

**Step 3: Commit**

---

### Task 25: Create admin frontend pages

**Files:**
- Create: `frontend/src/components/AdminLayout.tsx`
- Create: `frontend/src/pages/admin/AdminBooksPage.tsx`
- Create: `frontend/src/pages/admin/AdminCategoriesPage.tsx`
- Create: `frontend/src/pages/admin/AdminOrdersPage.tsx`
- Create: `frontend/src/api/admin.ts`

**dependencies:** ["Create admin routers", "Setup protected routes on frontend"]

**Step 1: Create AdminLayout** — Ant Design Layout with Sider (sidebar nav: Books, Categories, Orders) and Content area.

**Step 2: Create admin API** — reuses book/category/order API functions with admin endpoints.

**Step 3: Create AdminBooksPage** — Ant Design Table (title, author, price, stock, category, actions), Modal form for Add/Edit (with image upload via `<input type="file">`), delete confirmation Popconfirm.

**Step 4: Create AdminCategoriesPage** — Table (name, description, book count, actions), Modal form for Add/Edit, delete Popconfirm.

**Step 5: Create AdminOrdersPage** — Table (order ID, user, date, total, status, actions), status update via Select dropdown in table.

**Step 6: Add admin routes** (`/admin`, `/admin/books`, `/admin/categories`, `/admin/orders`) wrapped with ProtectedRoute + admin check.

**Step 7: Commit**

---

## Phase 8: Integration & Polish

### Task 26: Create seed data script

**Files:**
- Create: `backend/app/seed.py`

**dependencies:** ["Create admin routers", "Create frontend home page with book catalog"]

**Step 1: Create seed script** — creates an admin user (admin@bookstore.com / admin123), 5 sample categories (文学, 科技, 历史, 哲学, 艺术), 20 sample books across categories, sample user (user@bookstore.com / user123).

**Step 2: Commit**

---

### Task 27: Add frontend Layout, error handling, and polish

**Files:**
- Create: `frontend/src/components/Layout.tsx`
- Modify: `frontend/src/App.tsx`

**dependencies:** ["All frontend pages created"]

**Step 1: Create Layout component** — Ant Design Layout with Header (logo/app name, BookSearch, cart icon with badge, user menu dropdown with Login/Register or username/Orders/Logout), Content area (Outlet), Footer.

**Step 2: Wrap all routes in Layout via App.tsx route configuration.**

**Step 3: Add error boundaries and Axios interceptor enhancements** — display Ant Design `message.error()` for network/server errors.

**Step 4: Add loading states** — Spin components for all async data fetching.

**Step 5: Commit**

---

### Task 28: Final integration test and verify docker-compose

**Files:**
- No new files, verify all existing

**dependencies:** ["All previous tasks"]

**Step 1: Run `docker-compose up --build`** — verify all three services start without errors.

**Step 2: Verify frontend accessible at `http://localhost:80`**

**Step 3: Verify API docs at `http://localhost:8000/docs`**

**Step 4: Run seed script** — `docker-compose exec backend python -m app.seed`

**Step 5: Manual smoke test:**
- Visit home page, see book list
- Search by keyword
- Filter by category
- Register new user
- Login
- Add books to cart
- Modify quantities, remove items
- Place order with mock payment
- View order history
- Login as admin, add/edit/delete books and categories
- Update order status

**Step 6: Commit any fixes**
