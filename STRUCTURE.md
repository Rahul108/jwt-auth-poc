login_registration_poc/
│
├── backend/                              # NestJS Backend
│   ├── src/
│   │   ├── auth/                        # Authentication Module
│   │   │   ├── strategies/
│   │   │   │   ├── jwt.strategy.ts      # JWT authentication strategy
│   │   │   │   └── refresh-jwt.strategy.ts  # Refresh token strategy
│   │   │   ├── guards/
│   │   │   │   ├── jwt-auth.guard.ts    # JWT auth guard
│   │   │   │   └── refresh-jwt.guard.ts # Refresh JWT guard
│   │   │   ├── dtos/
│   │   │   │   ├── register.dto.ts      # Registration validation DTO
│   │   │   │   └── login.dto.ts         # Login validation DTO
│   │   │   ├── auth.module.ts           # Auth module definition
│   │   │   ├── auth.service.ts          # Auth business logic
│   │   │   └── auth.controller.ts       # Auth endpoints
│   │   ├── users/                       # Users Module
│   │   │   ├── entities/
│   │   │   │   └── user.entity.ts       # User database entity
│   │   │   ├── dtos/
│   │   │   │   └── create-user.dto.ts   # User creation DTO
│   │   │   ├── users.module.ts          # Users module definition
│   │   │   └── users.service.ts         # User database operations
│   │   ├── main.ts                      # Application entry point
│   │   └── app.module.ts                # Root application module
│   ├── package.json                     # Node dependencies
│   ├── tsconfig.json                    # TypeScript configuration
│   ├── Dockerfile                       # Docker image for backend
│   ├── .dockerignore                    # Files to exclude from Docker
│   ├── .gitignore                       # Git ignore rules
│   └── .env.example                     # Environment variables template
│
├── frontend/                             # React Frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── RegisterPage.jsx         # Registration form page
│   │   │   ├── LoginPage.jsx            # Login form page
│   │   │   └── DashboardPage.jsx        # User dashboard page
│   │   ├── components/
│   │   │   ├── ProtectedRoute.jsx       # Route protection HOC
│   │   │   ├── FormInput.jsx            # Reusable form input
│   │   │   └── ErrorMessage.jsx         # Error message display
│   │   ├── services/
│   │   │   ├── apiClient.js             # Axios instance with interceptors
│   │   │   └── authService.js           # Auth API calls
│   │   ├── App.jsx                      # Root app component
│   │   ├── index.jsx                    # React render entry point
│   │   └── index.css                    # Tailwind CSS imports
│   ├── public/
│   │   └── index.html                   # HTML template
│   ├── package.json                     # Node dependencies
│   ├── vite.config.js                   # Vite bundler config
│   ├── tailwind.config.js               # Tailwind CSS config
│   ├── postcss.config.js                # PostCSS config
│   ├── Dockerfile                       # Docker image for frontend
│   ├── .dockerignore                    # Files to exclude from Docker
│   ├── .gitignore                       # Git ignore rules
│   └── .env.example                     # Environment variables template
│
├── docker-compose.yml                   # Docker Compose orchestration
├── README.md                            # Project documentation
└── .gitignore                           # Root level git ignore
