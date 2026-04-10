#!/bin/bash

# MongoDB & Mongoose Installation Script for Windows/Linux/Mac

echo "🗄️  MongoDB & Mongoose Setup"
echo "=============================="

# Function to check if MongoDB is installed
check_mongodb() {
    if command -v mongod &> /dev/null; then
        echo "✅ MongoDB is installed"
        mongod --version
        return 0
    else
        echo "❌ MongoDB is not installed"
        return 1
    fi
}

# Function to check if Docker is available
check_docker() {
    if command -v docker &> /dev/null; then
        echo "✅ Docker is available"
        docker --version
        return 0
    else
        echo "❌ Docker is not installed"
        return 1
    fi
}

# Install Node.js dependencies
echo ""
echo "📦 Installing Node.js dependencies..."
npm install

# Check for MongoDB
echo ""
echo "🔍 Checking for MongoDB..."
check_mongodb

if [ $? -ne 0 ]; then
    echo ""
    echo "⚠️  MongoDB not found. You have two options:"
    echo ""
    echo "Option 1: Use Docker"
    if check_docker; then
        echo "  Run: docker run -d --name mongodb -p 27017:27017 mongo"
    fi
    echo ""
    echo "Option 2: Use MongoDB Atlas (Cloud)"
    echo "  1. Go to https://www.mongodb.com/cloud/atlas"
    echo "  2. Create free account and cluster"
    echo "  3. Get connection string"
    echo "  4. Add to .env.local: MONGODB_URI=<connection_string>"
    echo ""
fi

# Create .env.local if not exists
if [ ! -f ".env.local" ]; then
    echo ""
    echo "📝 Creating .env.local..."
    cp .env.example .env.local
    echo "✅ Please update .env.local with your MongoDB URI"
fi

# Add JWT_SECRET if not exists
if ! grep -q "JWT_SECRET" .env.local; then
    echo ""
    echo "🔐 Adding JWT_SECRET to .env.local..."
    echo "JWT_SECRET=$(openssl rand -base64 32)" >> .env.local
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update MONGODB_URI in .env.local"
echo "2. Run: npm run dev"
echo "3. Navigate to http://localhost:3000/signup to create a user"
echo ""
