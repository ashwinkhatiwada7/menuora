"use client";
export function ErrorMessage({
  message,
  status,
}: {
  message: string;
  status?: number;
}) {
  // error-message.tsx
  console.log("RECEIVED:", message, "type:", typeof message);
  return (
    <div className="w-full h-full mx-auto items-center justify-center">
      <div>
        <span className=" text-red-500">{message}</span>
      </div>
    </div>
  );
}
