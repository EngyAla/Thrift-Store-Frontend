"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { fileSizeMb } from "@/lib/format";
import { Alert } from "@/components/ui/alert";
import { CloseIcon, UploadIcon } from "@/components/ui/icons";

const MAX_FILES = 6;
const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

function Preview({ file, onRemove }: { file: File; onRemove: () => void }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return (
    <div className="group relative">
      <div
        className="aspect-square rounded-lg border border-line bg-cream-deep bg-cover bg-center"
        role="img"
        aria-label={file.name}
        style={url ? { backgroundImage: `url(${url})` } : undefined}
      />
      <button
        type="button"
        onClick={onRemove}
        className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-forest shadow-sm transition-colors hover:bg-white"
        aria-label={`Remove ${file.name}`}
      >
        <CloseIcon className="h-3.5 w-3.5" />
      </button>
      <p className="mt-1 truncate text-[11px] text-muted">{fileSizeMb(file.size)}</p>
    </div>
  );
}

export function ImageUploader({
  files,
  onChange,
  error,
  onError,
}: {
  files: File[];
  onChange: (files: File[]) => void;
  error?: string;
  onError: (message: string | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const addFiles = (incoming: FileList | File[]) => {
    const next = [...files];
    for (const file of Array.from(incoming)) {
      if (next.length >= MAX_FILES) {
        onError(`You can add up to ${MAX_FILES} photos.`);
        break;
      }
      if (!ACCEPTED.includes(file.type)) {
        onError("Use a JPG, PNG or WebP photo.");
        continue;
      }
      if (file.size > MAX_BYTES) {
        onError(`${file.name} is ${fileSizeMb(file.size)}. Each photo must be 10 MB or less.`);
        continue;
      }
      next.push(file);
    }
    onChange(next);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addFiles(event.dataTransfer.files);
        }}
        className={cn(
          "rounded-xl border-2 border-dashed bg-cream/60 px-6 py-10 text-center transition-colors",
          dragging ? "border-forest bg-cream-deep" : error ? "border-rust" : "border-line-strong",
        )}
      >
        <UploadIcon className="mx-auto h-7 w-7 text-forest" />
        <p className="mt-4 text-[17px] font-semibold text-forest">Drop your clothing photos here</p>
        <p className="mt-1.5 text-xs text-muted">Front, back and close-up details · JPG, PNG or WebP · Up to 10 MB each</p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-5 inline-flex h-10 items-center rounded-lg border border-forest bg-white px-5 text-sm text-forest transition-colors hover:bg-cream-deep"
        >
          {files.length > 0 ? "Add more photos" : "Choose photos"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED.join(",")}
          multiple
          className="hidden"
          onChange={(event) => {
            if (event.target.files) addFiles(event.target.files);
          }}
        />
      </div>

      {error ? (
        <Alert tone="error" className="mt-3">
          {error}
        </Alert>
      ) : null}

      {files.length > 0 ? (
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
          {files.map((file, index) => (
            <Preview
              key={`${file.name}-${file.lastModified}-${index}`}
              file={file}
              onRemove={() => {
                onChange(files.filter((_, itemIndex) => itemIndex !== index));
                onError(null);
              }}
            />
          ))}
        </div>
      ) : null}

      <p className="mt-3 text-xs text-muted">
        {files.length > 0 ? `${files.length} of ${MAX_FILES} photos selected. ` : ""}The first photo becomes the cover.
        Images are shown on the listing only; the models never read them.
      </p>
    </div>
  );
}
