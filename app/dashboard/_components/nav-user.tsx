"use client";

import { LogOutIcon } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth-client";

export function NavUser({
  user,
}: {
  user: {
    name: string;
    email: string;
    avatar: string;
  };
}) {
  const [isPending, startTransition] = useTransition();

  function handleLogout() {
    startTransition(async () => {
      try {
        const { error } = await authClient.signOut();
        if (error) throw error;

        // a full page load also clears this user's data from memory
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/login");
      } catch {
        toast.error("Could not log out. Please try again");
      }
    });
  }

  return (
    <SidebarMenu className="gap-1">
      {/* <SidebarMenuItem>
        <div className="flex items-center gap-2 p-2 text-sm group-data-[collapsible=icon]:p-0">
          <Avatar className="rounded-lg after:rounded-lg">
            <AvatarImage
              src={user.avatar}
              alt={user.name}
              className="rounded-lg"
            />
            <AvatarFallback className="rounded-lg">
              {user.name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="grid flex-1 leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate font-medium">{user.name}</span>
            <span className="truncate text-xs">{user.email}</span>
          </div>
        </div>
      </SidebarMenuItem> */}

      {/* shrinks to only the icon when the sidebar is minimized */}
      <SidebarMenuItem>
        <SidebarMenuButton
          tooltip="Log out"
          aria-label={isPending ? "Logging out" : "Log out"}
          disabled={isPending}
          onClick={handleLogout}
          className="bg-destructive/10 font-medium text-destructive hover:bg-destructive/20 hover:text-destructive active:bg-destructive/20 active:text-destructive dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:active:bg-destructive/30"
        >
          {isPending ? <Spinner /> : <LogOutIcon />}
          <span>{isPending ? "Logging out..." : "Log out"}</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
