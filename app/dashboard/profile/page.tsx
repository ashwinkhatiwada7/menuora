import { Suspense } from "react";
import Profile from "./_components/profile";
import ProfileSkeleton from "./_components/profile-skeleton";

export default function Page() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <Profile />
    </Suspense>
  );
}
