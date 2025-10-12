"use client";

import React from "react";
import { useAuth, useUser } from "@clerk/nextjs";

const ClerkDebug = () => {
  const { isLoaded: authLoaded, userId, isSignedIn } = useAuth();
  const { isLoaded: userLoaded, user } = useUser();

  // Only show in development
  if (process.env.NODE_ENV === "production") {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-black text-white p-4 rounded-lg text-xs max-w-sm z-50">
      <h3 className="font-bold mb-2">Clerk Debug Info</h3>
      <div className="space-y-1">
        <div>Auth Loaded: {authLoaded ? "✅" : "❌"}</div>
        <div>User Loaded: {userLoaded ? "✅" : "❌"}</div>
        <div>Is Signed In: {isSignedIn ? "✅" : "❌"}</div>
        <div>User ID: {userId || "None"}</div>
        <div>User Email: {user?.emailAddresses?.[0]?.emailAddress || "None"}</div>
        <div>Publishable Key: {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? "✅ Set" : "❌ Missing"}</div>
        <div>Sign-in URL: {process.env.NEXT_PUBLIC_CLERK_SIGN_IN_URL || "Not set"}</div>
        <div>Sign-up URL: {process.env.NEXT_PUBLIC_CLERK_SIGN_UP_URL || "Not set"}</div>
      </div>
    </div>
  );
};

export default ClerkDebug;
