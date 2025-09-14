import { auth, currentUser } from "@clerk/nextjs/server";
import Navigation from "@/components/Navigation";
import MicroMacroManager from "@/components/MicroMacroManager";
import LandingPage from "@/components/LandingPage";

export default async function Home() {
  const { userId } = await auth();

  if (!userId) {
    return <LandingPage />;
  }

  const user = await currentUser();

  // Extract only the plain data we need to pass to client component
  const userData = {
    firstName: user?.firstName || null,
    fullName: user?.fullName || null,
    imageUrl: user?.imageUrl || null,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        <Navigation userData={userData} />
        <MicroMacroManager />
      </div>
    </div>
  );
}
