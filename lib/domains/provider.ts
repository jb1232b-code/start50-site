import "server-only";
import type { DomainProvider } from "./types";
import { namecom } from "./providers/namecom";
import { mockRegistrar } from "./providers/mock";

/** True once the registrar account's details are in the environment. */
export function registrarConfigured(): boolean {
  const live = process.env.NAMECOM_ENV === "live";
  return !!process.env.NAMECOM_USERNAME && !!(live ? process.env.NAMECOM_TOKEN : process.env.NAMECOM_TEST_TOKEN);
}

/** The registrar new domains are bought through. DOMAIN_PROVIDER=mock forces the in-memory one. */
export function domainProvider(): DomainProvider {
  if (process.env.DOMAIN_PROVIDER === "mock") return mockRegistrar;
  return namecom;
}

/** The adapter that holds an existing domain, by the id stored with it. */
export function providerById(id: string | null): DomainProvider {
  return id === "mock" ? mockRegistrar : namecom;
}
