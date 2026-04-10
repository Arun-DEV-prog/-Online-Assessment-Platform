# 🎓 Online Assessment Platform - Complete Guide

> A production-ready online exam platform with MongoDB & Next.js

## 📋 Table of Contents

1. [Quick Start](#quick-start)
2. [Features](#features)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Setup Instructions](#setup-instructions)
6. [How to Use](#how-to-use)
7. [API Endpoints](#api-endpoints)
8. [Database Models](#database-models)

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local, Docker, or Atlas)

### Setup in 3 Steps

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# Edit .env.local with your MongoDB URI

# 3. Seed database and start
npm run seed
npm run dev
```

Visit: [http://localhost:3000](http://localhost:3000)

---

## ✨ Features

### For Candidates

- ✅ User authentication (sign up, login)
- ✅ Browse available online tests
- ✅ Take exams with timer/countdown
- ✅ Answer multiple-choice, true-false, and short-answer questions
- ✅ View test results and scores
- ✅ Track completed tests
- ✅ Search tests by title

### For Employers/Admins

- ✅ Create and manage online tests
- ✅ Add/edit questions with options
- ✅ Publish tests for candidates
- ✅ View candidate results per test
- ✅ See detailed candidate information (name, email, score, status)
- ✅ Track test completion status
- ✅ Analytics: total candidates, passed/failed, average score

### Technical Features

- 🔐 JWT authentication with secure tokens
- 🗄️ MongoDB with Mongoose ORM
- 📱 Fully responsive design
- 🎨 Tailwind CSS styling
- 🔔 Real-time timer for exams
- 📊 Score calculation with negative marking
- 🔄 State management with Zustand
- 📡 Axios with interceptors for API calls

---

## 🛠️ Tech Stack

### Frontend

- **Next.js 16.2.3** - React framework with SSR
- **TypeScript** - Type safety
- **Tailwind CSS 4.2** - Utility-first CSS
- **React Hook Form** - Form management
- **Zustand** - State management
- **Axios** - HTTP client

### Backend

- **Next.js API Routes** - Server-side endpoints
- **Node.js** - Runtime
- **Express-like routing** - Via Next.js

### Database

- **MongoDB** - NoSQL database
- **Mongoose 8.0.3** - ODM for MongoDB

### Authentication

- **JWT** - Token-based authentication
- **bcryptjs** - Password hashing
- **jsonwebtoken** - Token generation/verification

### Development

- **ESLint 9** - Code linting
- **TypeScript** - Type checking
- **Next.js Turbopack** - Fast bundling

---

## 📁 Project Structure

```
d:\online-assessment/
├── app/                          # Next.js app directory
│   ├── layout.tsx               # Root layout with providers
│   ├── page.tsx                 # Home page
│   ├── api/                     # API routes
│   │   ├── auth/
│   │   │   ├── login/route.ts   # POST: User login
│   │   │   └── register/route.ts # POST: User registration
│   │   ├── tests/
│   │   │   ├── route.ts         # GET: Fetch tests
│   │   │   ├── [id]/
│   │   │   │   ├── start/route.ts # POST: Start exam
│   │   │   │   └── results/route.ts # GET: Get candidate results
│   │   │   └── search/route.ts  # GET: Search tests
│   │   ├── test-results/
│   │   │   ├── route.ts         # GET: Fetch results
│   │   │   └── [id]/route.ts    # PUT: Update result
│   ├── dashboard/               # Candidate dashboard
│   │   └── page.tsx            # View available tests
│   ├── employer/                # Employer panel
│   │   └── page.tsx            # Create/manage tests
│   ├── test/
│   │   └── [id]/               # Test taking interface
│   │       ├── page.tsx        # Exam page
│   │       └── result/page.tsx  # Results page
│   ├── signin/                  # Authentication pages
│   │   ├── page.tsx
│   │   └── layout.tsx
│   └── signup/
│       ├── page.tsx
│       └── layout.tsx
│
├── src/
│   ├── components/              # React components
│   │   ├── common/             # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── index.ts
│   │   ├── dashboard/          # Dashboard components
│   │   │   ├── DashboardHeader.tsx
│   │   │   ├── TestCard.tsx
│   │   │   ├── EmployerTestCard.tsx
│   │   │   ├── CandidateResults.tsx
│   │   │   └── index.ts
│   │   ├── forms/              # Form components
│   │   │   ├── LoginForm.tsx
│   │   │   ├── SignUpForm.tsx
│   │   │   ├── CreateTestForm.tsx
│   │   │   ├── QuestionsManagement.tsx
│   │   │   ├── QuestionFormModal.tsx
│   │   │   └── index.ts
│   │   ├── layouts/            # Layout components
│   │   └── providers/
│   │       └── RootProvider.tsx # Zustand provider
│   │
│   ├── db/
│   │   └── connect.ts          # MongoDB connection
│   │
│   ├── models/                 # Mongoose schemas
│   │   ├── User.ts             # User model
│   │   ├── OnlineTest.ts       # Test model with questions virtual
│   │   ├── Question.ts         # Question model with options
│   │   ├── TestResult.ts       # Test result model
│   │   └── index.ts
│   │
│   ├── hooks/                  # React hooks
│   │   ├── useAsync.ts         # Generic async hook
│   │   ├── useForm.ts          # Form handling
│   │   ├── useMultiStepForm.ts # Multi-step forms
│   │   ├── useTestManagement.ts # Test CRUD
│   │   ├── useQuestionManagement.ts
│   │   └── index.ts
│   │
│   ├── lib/                    # Utilities & library code
│   │   ├── axiosClient.ts      # Axios with interceptors
│   │   ├── jwt.ts              # Token verification
│   │   ├── config.ts           # App config
│   │   └── index.ts
│   │
│   ├── services/               # API services
│   │   ├── userService.ts      # User API calls
│   │   └── index.ts
│   │
│   ├── store/                  # Zustand stores
│   │   ├── authStore.ts        # Auth state
│   │   ├── uiStore.ts          # UI state
│   │   └── index.ts
│   │
│   ├── types/                  # TypeScript types
│   │   ├── user.ts             # User types
│   │   ├── test.ts             # Test types
│   │   ├── api.ts              # API types
│   │   └── index.ts
│   │
│   ├── utils/                  # Utility functions
│   │   ├── errorHandler.ts
│   │   └── formatters.ts
│   │
│   └── validation/             # Zod schemas
│       └── userSchemas.ts      # Form validation
│
├── scripts/                     # Utility scripts
│   ├── seed-db.js             # Database seeding
│   ├── check-db.js            # Database verification
│   └── populate-questions.js  # Question population
│
├── public/                     # Static assets
│
├── .env.local                 # Environment variables (create from .env.example)
├── .env.example               # Environment template
├── package.json              # Dependencies
├── tsconfig.json             # TypeScript config
├── next.config.ts            # Next.js config
├── middleware.ts             # Auth middleware
├── middleware.ts             # Protection for protected routes
├── eslint.config.mjs         # Linting rules
└── postcss.config.mjs        # Tailwind CSS config
```

### Key Directories Explained

| Directory         | Purpose                     |
| ----------------- | --------------------------- |
| `app/`            | Next.js routes and pages    |
| `src/components/` | Reusable React components   |
| `src/models/`     | MongoDB schemas (Mongoose)  |
| `src/hooks/`      | Custom React hooks          |
| `src/store/`      | Global state (Zustand)      |
| `src/services/`   | API integration layer       |
| `src/types/`      | TypeScript interfaces       |
| `scripts/`        | Utility and seeding scripts |

---

## 🔧 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

Installs all packages including:

- `mongoose@8.0.3` - MongoDB ODM
- `bcryptjs@2.4.3` - Password hashing
- `jsonwebtoken@9.0.0` - JWT auth
- `zod@4.3.6` - Schema validation
- `zustand@5.0.12` - State management
- `react-hook-form@7.62.0` - Form handling

### 2. Configure MongoDB

Choose one option:

#### Option A: Local MongoDB (Recommended for Development)

**Windows:**

- Download from [mongodb.com/download](https://www.mongodb.com/try/download/community)
- Run installer and follow prompts
- MongoDB should auto-start as a service

**macOS:**

```bash
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu/Debian):**

```bash
sudo apt-get install -y mongodb
sudo systemctl start mongod
```

**Verify:**

```bash
mongosh
# Should connect successfully
```

#### Option B: Docker

```bash
docker run -d \
  --name mongodb \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password \
  mongo

# Connection URI for .env.local:
# mongodb://admin:password@localhost:27017/akij-resource?authSource=admin
```

#### Option C: MongoDB Atlas (Cloud - Easiest)

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create free account and cluster
3. Get connection string (looks like):
   ```
   mongodb+srv://username:password@cluster0.xxx.mongodb.net/akij-resource?retryWrites=true&w=majority
   ```

### 3. Configure Environment

```bash
# Copy example to local
cp .env.example .env.local
```

Edit `.env.local`:

```env
# Database (choose one)
MONGODB_URI=mongodb://localhost:27017/akij-resource
# OR
MONGODB_URI=mongodb+srv://username:password@cluster0.xxx.mongodb.net/akij-resource

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# JWT (run: openssl rand -base64 32)
JWT_SECRET=your-secret-key-here

# Environment
NODE_ENV=development
```

### 4. Seed Database

```bash
npm run seed
```

This creates:

- 16 published tests
- 150+ questions across all tests
- Sample data for testing

**Output:**

```
✅ Connected to database
📢 Publishing 16 unpublished tests...
✅ All tests are now published!
```

### 5. Start Development Server

```bash
npm run dev
```

**Output:**

```
✔ Ready in 1234ms
- Local:        http://localhost:3000
- Environments: .env.local
```

Visit: [http://localhost:3000](http://localhost:3000)

---

## 📚 How to Use

### For Candidates

#### 1. Sign Up

- Go to [/signup](http://localhost:3000/signup)
- Enter email, password, confirm password
- Click "Sign Up"

#### 2. View Available Tests

- After login, go to [/dashboard](http://localhost:3000/dashboard)
- See all published tests in a grid
- Search tests by title (optional)

#### 3. Take an Exam

- Click "Start" on any test
- Read each question
- Select your answer (multiple-choice or true-false)
- Use Previous/Next buttons to navigate
- Click "Save & Continue" to proceed
- On the last question, click "Submit Test"
- Timer counts down automatically

#### 4. View Results

- After submission, see your score
- View percentage and pass/fail status
- Back to dashboard to attempt other tests

### For Employers

#### 1. Login to Employer Dashboard

- Go to [/employer](http://localhost:3000/employer)
- Same login as candidates (you need employer role)

#### 2. Create a Test

- Click "Create Online Test"
- Fill in:
  - Test title
  - Description
  - Duration (minutes)
  - Number of questions
  - Passing score (%)
  - Difficulty level
  - Category
- Click "Create"

#### 3. Add Questions

- After creation, "Manage Questions" button appears
- Click "Add Question"
- Select question type:
  - **Multiple Choice**: Add options and mark correct ones
  - **True/False**: Predefined options
  - **Short Answer**: Text input
- Add explanation (optional)
- Save question
- Repeat for all questions

#### 4. Publish Test

- Toggle "Published" to make test available to candidates
- Click "Save"

#### 5. View Candidate Results

- Click "View Candidates" on any test
- See table of all candidates who took the test
- View: name, email, score, pass/fail status, date
- Click "View" for detailed candidate information

### Admin Functions

#### Seeding Database

Run seeding script to add sample data:

```bash
npm run seed
```

#### Check Database

Verify data was created:

```bash
node scripts/check-db.js
```

---

## 🔌 API Endpoints

### Authentication

| Method | Endpoint             | Purpose           |
| ------ | -------------------- | ----------------- |
| POST   | `/api/auth/register` | Register new user |
| POST   | `/api/auth/login`    | User login        |

### Tests

| Method | Endpoint                     | Purpose                 |
| ------ | ---------------------------- | ----------------------- |
| GET    | `/api/tests`                 | Get all published tests |
| GET    | `/api/tests?isEmployer=true` | Get employer's tests    |
| GET    | `/api/tests/search?q=query`  | Search tests            |
| POST   | `/api/tests`                 | Create new test         |
| PUT    | `/api/tests/:id`             | Update test             |
| DELETE | `/api/tests/:id`             | Delete test             |
| POST   | `/api/tests/:id/start`       | Start exam session      |
| GET    | `/api/tests/:id/results`     | Get candidate results   |

### Test Results

| Method | Endpoint                | Purpose             |
| ------ | ----------------------- | ------------------- |
| GET    | `/api/test-results`     | Get user's results  |
| PUT    | `/api/test-results/:id` | Submit exam answers |

### Questions

| Method | Endpoint                   | Purpose            |
| ------ | -------------------------- | ------------------ |
| GET    | `/api/tests/:id/questions` | Get test questions |
| POST   | `/api/tests/:id/questions` | Add question       |
| PUT    | `/api/questions/:id`       | Update question    |
| DELETE | `/api/questions/:id`       | Delete question    |

---

## 🗄️ Database Models

### User Model

```typescript
{
  _id: ObjectId
  name: string
  email: string (unique)
  password: string (hashed with bcrypt)
  role: 'user' | 'employer' | 'admin'
  referenceId: string (unique)
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}
```

### OnlineTest Model

```typescript
{
  _id: ObjectId
  title: string
  description?: string
  duration: number (minutes)
  totalQuestions: number
  negativeMarking: number (default: -0.25)
  passingScore: number (%) default: 40
  category?: string (management|technical|programming|psychometric|aptitude|english)
  difficulty: 'easy' | 'medium' | 'hard'
  createdBy: ObjectId (User ref)
  isPublished: boolean (default: false)
  scheduledStartTime?: Date
  scheduledEndTime?: Date
  createdAt: Date
  updatedAt: Date

  // Virtual field
  questions: [Question] // populated on request
}
```

### Question Model

```typescript
{
  _id: ObjectId
  testId: ObjectId (OnlineTest ref) - REQUIRED
  questionNumber: number
  text: string
  type: 'multiple-choice' | 'true-false' | 'short-answer'
  options: [
    {
      text: string
      isCorrect: boolean
    }
  ]
  correctAnswer?: string
  explanation?: string
  marks: number (default: 1)
  createdAt: Date
  updatedAt: Date
}
```

### TestResult Model

```typescript
{
  _id: ObjectId
  userId: ObjectId (User ref)
  testId: ObjectId (OnlineTest ref)
  score: number
  totalMarks: number
  percentage: number
  isPassed: boolean
  status: 'completed' | 'in-progress' | 'abandoned'
  answers: [
    {
      questionId: ObjectId
      selectedAnswer: string | string[]
      isCorrect: boolean
      marksObtained: number
    }
  ]
  startedAt: Date
  completedAt?: Date
  duration: number (seconds)
  createdAt: Date
  updatedAt: Date
}
```

---

## 📝 Environment Variables

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/akij-resource

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# JWT Secret (generate with: openssl rand -base64 32)
JWT_SECRET=your-secret-key-change-this

# Environment
NODE_ENV=development
```

---

## 🛠️ Available Commands

```bash
# Development
npm run dev              # Start dev server (http://localhost:3000)

# Build & Production
npm run build            # Build for production
npm start               # Start production server

# Database
npm run seed            # Seed database with sample data

# Utilities
node scripts/check-db.js           # Check database contents
node scripts/populate-questions.js # Add questions to empty tests

# Linting
npm run lint            # Run ESLint
```

---

## 🐛 Troubleshooting

### MongoDB Connection Error

**Problem:** `MongooseServerSelectionError`

**Solution:** Ensure MongoDB is running

```bash
# Check if MongoDB is running
mongosh

# If not, start it
# macOS: brew services start mongodb-community
# Windows: mongod.exe
# Linux: sudo systemctl start mongod
```

### Port 3000 Already in Use

```bash
# Find and kill process on port 3000
# Windows: netstat -ano | findstr :3000
# macOS/Linux: lsof -i :3000
```

### JWT Token Expired

Each token expires after 24 hours. New token generated on next login.

### Tests Not Showing

1. Verify tests are published (`isPublished: true`)
2. Run seed script: `npm run seed`
3. Check database: `node scripts/check-db.js`

---

## 📊 Features Implemented

- ✅ User Authentication (JWT)
- ✅ Role-based Access Control (Candidate/Employer/Admin)
- ✅ Test Management (Create/Edit/Delete/Publish)
- ✅ Question Management (Multiple types, options, answers)
- ✅ Exam Taking (Timer, navigation, answer tracking)
- ✅ Score Calculation (With negative marking)
- ✅ Results Tracking (Per candidate per test)
- ✅ Candidate Management (View all candidates for a test)
- ✅ Search & Filter (By test title)
- ✅ Responsive Design (Mobile & desktop)
- ✅ Form Validation (Zod schemas)
- ✅ API Error Handling
- ✅ Loading States & Spinners
- ✅ Modal Dialogs
- ✅ Pagination

---

## 📱 Responsive Design

The application is fully responsive and works on:

- ✅ Desktop (1920px+)
- ✅ Tablet (768px-1024px)
- ✅ Mobile (320px-767px)

Built with Tailwind CSS responsive utilities.

---

## 🔒 Security Features

- ✅ Password hashing with bcryptjs
- ✅ JWT token-based authentication
- ✅ Protected API routes
- ✅ HTTP-only cookies support
- ✅ CORS-ready
- ✅ Input validation with Zod
- ✅ XSS protection

---

## 📞 Support

For issues or questions:

1. Check [Troubleshooting](#troubleshooting) section
2. Review [API Endpoints](#api-endpoints)
3. Check your [Environment Variables](#environment-variables)
4. Verify [Database Models](#database-models)

---

**Last Updated:** April 10, 2026  
**Version:** 1.0.0
