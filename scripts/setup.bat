@echo off
echo 🚀 Setting up CrewSelect - Automated Internship Screening Platform
echo ==================================================================

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ and try again.
    echo    Download from: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js detected

REM Install dependencies
echo 📦 Installing dependencies...
call npm install

if errorlevel 1 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully

REM Check for environment file
if not exist ".env.local" (
    echo 📝 Creating environment file...
    copy env.example .env.local
    echo ✅ Created .env.local from template
    echo.
    echo ⚠️  IMPORTANT: Please edit .env.local and configure the following:
    echo    - DATABASE_URL: Your PostgreSQL connection string
    echo    - JWT_SECRET: A secure secret key for JWT tokens
    echo    - SMTP configuration for email service
    echo    - OPENAI_API_KEY: Your OpenAI API key
    echo    - ADMIN_SECRET: A secure admin secret key
    echo.
    echo 📖 See README.md for detailed configuration instructions
) else (
    echo ✅ Environment file already exists
)

REM Generate database schema
echo 🗄️  Generating database schema...
call npm run db:generate

if errorlevel 1 (
    echo ❌ Failed to generate database schema
    pause
    exit /b 1
)

echo ✅ Database schema generated

REM Run database migrations
echo 🔄 Running database migrations...
call npm run db:migrate

if errorlevel 1 (
    echo ❌ Failed to run database migrations
    echo    Please ensure your DATABASE_URL is correct in .env.local
    pause
    exit /b 1
)

echo ✅ Database migrations completed

REM Seed database with sample data
echo 🌱 Seeding database with sample data...
call npm run db:seed

if errorlevel 1 (
    echo ⚠️  Database seeding failed (this is optional)
) else (
    echo ✅ Database seeded with sample data
)

echo.
echo 🎉 Setup completed successfully!
echo.
echo 📋 Next steps:
echo 1. Edit .env.local with your configuration
echo 2. Start the development server: npm run dev
echo 3. Open http://localhost:3000 in your browser
echo 4. Access admin dashboard at http://localhost:3000/admin
echo.
echo 🔧 Available commands:
echo    npm run dev          - Start development server
echo    npm run build        - Build for production
echo    npm run db:generate  - Generate database migrations
echo    npm run db:migrate   - Run database migrations
echo    npm run db:seed      - Seed database with sample data
echo    npm run db:studio    - Open Drizzle Studio (database GUI)
echo.
echo 📚 Documentation: See README.md for detailed information
echo 🆘 Support: Create an issue on GitHub if you encounter problems
echo.
echo Happy coding! 🚀
pause
