# BirdMart - Bird Breeder Marketplace

A full-stack e-commerce marketplace connecting bird breeders and buyers. Built with Angular, Node.js/Express, and PostgreSQL.

## Tech Stack

| Layer          | Technology          |
|---------------|---------------------|
| Frontend      | Angular 17          |
| Backend       | Node.js + Express   |
| Database      | PostgreSQL 15       |
| Auth          | JWT + bcrypt        |
| Containerization | Docker + Compose |

## Features

- **User Roles**: Buyer, Breeder, Admin
- **Bird Listings**: CRUD operations with image upload
- **Search & Filter**: By breed, location, name
- **Location Sorting**: Geolocation-based distance sorting
- **Shopping Cart**: Add, update, remove items
- **Checkout & Orders**: Full order workflow
- **Seller Verification**: Admin can verify breeders
- **Payment Ready**: Structured for Stripe/Razorpay integration

## Project Structure

```
birdmart/
├── backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # Route handlers
│   ├── database/        # SQL schema
│   ├── middleware/       # Auth, error handling, uploads
│   ├── models/          # Database queries
│   ├── routes/          # API route definitions
│   ├── server.js        # Express server entry point
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/   # Shared components (navbar, footer)
│   │   │   ├── guards/       # Route guards
│   │   │   ├── interceptors/ # HTTP interceptors
│   │   │   ├── models/       # TypeScript interfaces
│   │   │   ├── pages/        # Page components
│   │   │   └── services/     # API services
│   │   ├── environments/
│   │   ├── index.html
│   │   ├── main.ts
│   │   └── styles.css
│   ├── angular.json
│   ├── Dockerfile
│   └── package.json
└── docker-compose.yml
```

## Getting Started

### Prerequisites

- [Docker](https://www.docker.com/products/docker-desktop/) installed
- [Docker Compose](https://docs.docker.com/compose/) installed

### Run with Docker (Recommended)

```bash
cd birdmart
docker-compose up --build
```

This will start:
- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:5000
- **PostgreSQL**: localhost:5432

### Run Without Docker

#### Backend
```bash
cd backend
npm install
# Update .env with local PostgreSQL credentials
npm run dev
```

#### Frontend
```bash
cd frontend
npm install
npm start
```

## API Endpoints

### Auth
| Method | Endpoint         | Description      | Auth |
|--------|-----------------|------------------|------|
| POST   | /auth/register  | Register user    | No   |
| POST   | /auth/login     | Login user       | No   |
| GET    | /auth/profile   | Get profile      | Yes  |

### Birds
| Method | Endpoint         | Description           | Auth    |
|--------|------------------|-----------------------|---------|
| GET    | /birds/all       | List all birds        | No      |
| GET    | /birds/featured  | Featured birds        | No      |
| GET    | /birds/breeds    | List distinct breeds  | No      |
| GET    | /birds/:id       | Get bird by ID        | No      |
| POST   | /birds/add       | Add bird listing      | Breeder |
| PUT    | /birds/:id       | Update listing        | Breeder |
| DELETE | /birds/:id       | Delete listing        | Breeder |

### Cart
| Method | Endpoint            | Description        | Auth |
|--------|--------------------|--------------------|------|
| POST   | /cart/add          | Add to cart        | Yes  |
| GET    | /cart/:userId      | Get user's cart    | Yes  |
| PUT    | /cart/:id          | Update quantity    | Yes  |
| DELETE | /cart/remove/:id   | Remove item        | Yes  |
| DELETE | /cart/clear        | Clear cart         | Yes  |

### Orders
| Method | Endpoint              | Description        | Auth  |
|--------|-----------------------|--------------------|-------|
| POST   | /orders/create        | Create order       | Yes   |
| GET    | /orders/:userId       | Get user's orders  | Yes   |
| GET    | /orders/detail/:id    | Get order details  | Yes   |
| PUT    | /orders/:id/status    | Update status      | Admin |

### Admin
| Method | Endpoint              | Description        | Auth  |
|--------|-----------------------|--------------------|-------|
| GET    | /admin/users          | All users          | Admin |
| GET    | /admin/breeders       | All breeders       | Admin |
| PUT    | /admin/verify/:userId | Verify breeder     | Admin |
| GET    | /admin/orders         | All orders         | Admin |

## Environment Variables

| Variable       | Default                          | Description        |
|---------------|----------------------------------|--------------------|
| PORT          | 5000                             | Server port        |
| DB_HOST       | db                               | Database host      |
| DB_PORT       | 5432                             | Database port      |
| DB_USER       | birdmart_user                    | Database user      |
| DB_PASSWORD   | birdmart_pass                    | Database password  |
| DB_NAME       | birdmart_db                      | Database name      |
| JWT_SECRET    | birdmart_super_secret_key...     | JWT signing key    |
| JWT_EXPIRES_IN| 7d                               | Token expiry       |

## License

MIT
