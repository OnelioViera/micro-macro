"use client";

import React from "react";
import { SignInButton, SignUpButton, useAuth } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { ArrowRight, AlertCircle } from "lucide-react";

interface AuthButtonsProps {
  variant?: "default" | "cta";
  size?: "default" | "lg";
}

const AuthButtons: React.FC<AuthButtonsProps> = ({
  variant = "default",
  size = "default",
}) => {
  const { isLoaded } = useAuth();

  // Show loading state while Clerk is initializing
  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center space-x-4">
        <Button disabled size={size} className="px-8 py-3">
          Loading...
        </Button>
        <Button disabled variant="outline" size={size} className="px-8 py-3">
          Loading...
        </Button>
      </div>
    );
  }

  // Check if Clerk is properly configured
  const isClerkConfigured = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  if (!isClerkConfigured) {
    return (
      <div className="flex items-center justify-center space-x-4">
        <div className="flex items-center space-x-2 text-red-600 bg-red-50 px-4 py-2 rounded-lg">
          <AlertCircle className="w-4 h-4" />
          <span className="text-sm">Authentication not configured</span>
        </div>
      </div>
    );
  }

  if (variant === "cta") {
    return (
      <div className="flex items-center justify-center space-x-4">
        <SignInButton
          mode="redirect"
          forceRedirectUrl="/"
          signUpForceRedirectUrl="/sign-up"
        >
          <Button size={size} variant="secondary" className="px-8 py-3">
            Access Dashboard
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </SignInButton>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center space-x-4">
      <SignInButton
        mode="redirect"
        forceRedirectUrl="/"
        signUpForceRedirectUrl="/sign-up"
      >
        <Button size={size} className="px-8 py-3">
          Sign In
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </SignInButton>
      <SignUpButton
        mode="redirect"
        forceRedirectUrl="/"
        signInForceRedirectUrl="/sign-in"
      >
        <Button variant="outline" size={size} className="px-8 py-3">
          Sign Up
        </Button>
      </SignUpButton>
    </div>
  );
};

export default AuthButtons;
