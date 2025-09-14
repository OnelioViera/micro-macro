"use client";

import { UserButton } from "@clerk/nextjs";
import { Card } from "@/components/ui/card";

interface UserData {
  firstName: string | null;
  fullName: string | null;
  imageUrl: string | null;
}

interface NavigationProps {
  userData: UserData;
}

export default function Navigation({ userData }: NavigationProps) {
  return (
    <Card className="mb-6 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Welcome, {userData.firstName || userData.fullName || "User"}!
          </h1>
          <p className="text-gray-600">
            Manage your tasks with micro and macro views
          </p>
        </div>
        <UserButton
          afterSignOutUrl="/"
          appearance={{
            elements: {
              avatarBox: "h-10 w-10",
            },
          }}
        />
      </div>
    </Card>
  );
}
