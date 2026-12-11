"use client";
import { useEffect } from "react";
import { initApex } from "@/lib/apex";

/* Starts the hero WebGL reveal, smooth scroll and every animation once the page is on screen. */
export default function Experience() {
  useEffect(() => {
    const cleanup = initApex();
    return cleanup;
  }, []);
  return null;
}
