#!/bin/bash

# CrewSelect Setup Script
echo "🚀 Setting up CrewSelect - Automated Internship Screening Platform"
echo "=================================================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ and try again."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Check if PostgreSQL is available
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL client not found. Please ensure PostgreSQL is installed and accessible."
    echo "   You can install PostgreSQL from: https://www.postgresql.org/download/"
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"

# Check for environment file
if [ ! -f ".env.local" ]; then
    echo "📝 Creating environment file..."
    cp env.example .env.local
    echo "✅ Created .env.local from template"
    echo ""
    echo "⚠️  IMPORTANT: Please edit .env.local and configure the following:"
    echo "   - DATABASE_URL: Your PostgreSQL connection string"
    echo "   - JWT_SECRET: A secure secret key for JWT tokens"
    echo "   - SMTP configuration for email service"
    echo "   - OPENAI_API_KEY: Your OpenAI API key"
    echo "   - ADMIN_SECRET: A secure admin secret key"
    echo ""
    echo "📖 See README.md for detailed configuration instructions"
else
    echo "✅ Environment file already exists"
fi

# Generate database schema
echo "🗄️  Generating database schema..."
npm run db:generate

if [ $? -ne 0 ]; then
    echo "❌ Failed to generate database schema"
    exit 1
fi

echo "✅ Database schema generated"

# Run database migrations
echo "🔄 Running database migrations..."
npm run db:migrate

if [ $? -ne 0 ]; then
    echo "❌ Failed to run database migrations"
    echo "   Please ensure your DATABASE_URL is correct in .env.local"
    exit 1
fi

echo "✅ Database migrations completed"

# Seed database with sample data
echo "🌱 Seeding database with sample data..."
npm run db:seed

if [ $? -ne 0 ]; then
    echo "⚠️  Database seeding failed (this is optional)"
else
    echo "✅ Database seeded with sample data"
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Edit .env.local with your configuration"
echo "2. Start the development server: npm run dev"
echo "3. Open http://localhost:3000 in your browser"
echo "4. Access admin dashboard at http://localhost:3000/admin"
echo ""
echo "🔧 Available commands:"
echo "   npm run dev          - Start development server"
echo "   npm run build        - Build for production"
echo "   npm run db:generate  - Generate database migrations"
echo "   npm run db:migrate   - Run database migrations"
echo "   npm run db:seed      - Seed database with sample data"
echo "   npm run db:studio    - Open Drizzle Studio (database GUI)"
echo ""
echo "📚 Documentation: See README.md for detailed information"
echo "🆘 Support: Create an issue on GitHub if you encounter problems"
echo ""
echo "Happy coding! 🚀"
