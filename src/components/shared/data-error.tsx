"use client";

import { ApiError } from "@/services/api-client";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

/** Shared error state for data views, with the backend's own message when there is one. */
export function DataError({
  error,
  onRetry,
  title = "We could not load this",
}: {
  error: Error;
  onRetry?: () => void;
  title?: string;
}) {
  const isApi = error instanceof ApiError;
  const requestId = isApi ? error.requestId : undefined;

  return (
    <div className="space-y-4">
      <Alert tone="error" title={title}>
        {error.message}
        {isApi ? <span className="mt-1 block text-xs opacity-70">Error code: {error.code}</span> : null}
        {requestId ? <span className="mt-1 block text-xs opacity-70">Request: {requestId}</span> : null}
      </Alert>
      {onRetry ? (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}

export function isNotFound(error: Error): boolean {
  return error instanceof ApiError && error.status === 404;
}
