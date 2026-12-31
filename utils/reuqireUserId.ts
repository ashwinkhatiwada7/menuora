import { auth } from "@/lib/auth";
import { User } from "@/types/user-types";
import { headers } from "next/headers";

export async function requireUserId(): Promise<User | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const user = session?.user ?? null;

  return user;
}
