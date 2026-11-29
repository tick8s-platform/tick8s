"use client";

import { ensureBoneyardConfigured } from "../lib/boneyard";

/** Ensures boneyard-js bone registry and Cyber-Hyperlocal defaults mount once at app root. */
export function BoneyardProvider() {
  ensureBoneyardConfigured();
  return null;
}
