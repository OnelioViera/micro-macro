# Environment Setup Instructions

Your application is failing because it's missing required environment variables. Here's how to fix it:

## 1. Create `.env.local` file

Create a file named `.env.local` in your project root directory with the following content:

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/micro-macro

# Clerk Authentication Configuration  
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key_here
CLERK_SECRET_KEY=your_clerk_secret_key_here

# Clerk URL Configuration
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_SIGN_IN_FORCE_REDIRECT_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_FORCE_REDIRECT_URL=/
```

## 2. Set up MongoDB

### Option A: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. The URI `mongodb://localhost:27017/micro-macro` should work

### Option B: MongoDB Atlas (Cloud)
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account
3. Create a new cluster
4. Get your connection string
5. Replace the MONGODB_URI with your Atlas connection string

## 3. Set up Clerk Authentication

1. Go to [Clerk.com](https://clerk.com)
2. Create a free account
3. Create a new application
4. Copy your publishable key and secret key
5. Replace `your_clerk_publishable_key_here` and `your_clerk_secret_key_here` with your actual keys

## 4. Restart your development server

After creating the `.env.local` file:

```bash
npm run dev
```

## Error Details

The error you're seeing:
```
Error: Please define the MONGODB_URI environment variable inside .env.local
```

This happens because:
1. The API routes require MongoDB connection
2. The authentication requires Clerk configuration
3. Environment variables are missing

Once you complete these steps, your application should work correctly!
