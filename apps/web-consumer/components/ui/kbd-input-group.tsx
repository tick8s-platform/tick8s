"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";

// assets
import { SearchIcon } from "lucide-react";

//  ------------------------------ | KBD - INPUT GROUP | ------------------------------  //

export default function KbdInputGroup() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Global Command+K / Ctrl+K shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    } else {
      router.push("/search");
    }
  };

  return (
    <div
      className="flex w-full flex-col gap-6"
      style={{
        display: "flex",
        width: "100%",
        maxWidth: 420,
        flexDirection: "column",
      }}
    >
      <form
        onSubmit={handleSubmit}
        role="search"
        style={{ margin: 0, padding: 0, width: "100%" }}
        suppressHydrationWarning
        autoComplete="off"
      >
        <InputGroup>
          <InputGroupInput
            ref={inputRef}
            placeholder="Search events, artists, or venues"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search events, artists, fests"
            suppressHydrationWarning
          />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupAddon
            align="inline-end"
            role="button"
            tabIndex={0}
            onClick={handleSubmit}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            style={{ cursor: "pointer" }}
            aria-label="Submit search"
          >
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  );
}
