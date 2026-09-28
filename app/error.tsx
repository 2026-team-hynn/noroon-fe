"use client";

import { useRouter } from "next/navigation";

import PageError from "@/components/common/PageError";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  return (
    <PageError
      onRetry={() => {
        router.refresh();
        reset();
      }}
    />
  );
}
