# Micro-Macro Manager

A comprehensive task management dashboard built with Next.js, Clerk authentication, Shadcn/ui, and Tailwind CSS. This application provides both micro-level detailed task management and macro-level overview analytics.

## Features

- **Dual View System**: Switch between detailed task management and high-level overview
- **Task Management**: Create, edit, delete, and track tasks with full details
- **User Authentication**: Secure authentication powered by Clerk
- **Modern UI**: Beautiful, responsive interface using Shadcn/ui components
- **Real-time Updates**: Instant task status updates and calculations
- **Analytics Dashboard**: Comprehensive metrics and insights

## Tech Stack

- **Frontend**: Next.js 15 with App Router
- **Authentication**: Clerk
- **UI Components**: Shadcn/ui
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **TypeScript**: Full type safety

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Clerk account for authentication

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd micro-macro
```

2. Install dependencies:
```bash
npm install
```

3. Set up Clerk Authentication:
   - Go to [Clerk Dashboard](https://dashboard.clerk.com)
   - Create a new application
   - Get your publishable key and secret key
   - Update the `.env.local` file with your Clerk keys:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
CLERK_SECRET_KEY=sk_test_your_secret_key_here

NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Micro Management View
- **Add Tasks**: Fill out the form to create new tasks with detailed information
- **Edit Tasks**: Click the edit icon to modify task details inline
- **Update Status**: Use the dropdown to quickly change task status
- **Delete Tasks**: Remove tasks with confirmation dialog
- **Track Progress**: Monitor estimated vs actual hours

### Macro Overview View
- **Key Metrics**: View total tasks, completion rates, and priority breakdown
- **Department Analytics**: See task distribution across departments
- **Status Overview**: Visual progress bars for different task statuses
- **Executive Summary**: High-level insights for management

## Project Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── sign-in/
│   │   └── sign-up/
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/          # Shadcn/ui components
│   ├── MicroMacroManager.tsx
│   └── Navigation.tsx
├── lib/
│   └── utils.ts
└── middleware.ts
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add your Clerk environment variables in Vercel dashboard
4. Deploy!

### Other Platforms

Make sure to set the environment variables for Clerk authentication on your chosen platform.

## Environment Variables

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.