/* The contract between Start50 and whoever serves the websites (Vercel today).
   Publishing, editing, suspending and restoring a site are database states in this
   design, so the only thing a hosting provider is asked to do is answer for a domain. */

export interface HostedDomainStatus {
  /** The host accepts the domain and DNS points at it. */
  connected: boolean;
  /** A valid certificate is being served, so https:// works. */
  secure: boolean;
  /** What is still missing, in plain words, when not connected. */
  detail?: string;
}

/** Where a domain's DNS must point to reach the host. */
export interface HostTarget {
  /** Address for the bare domain (example.com). */
  apexA: string;
  /** Name that www.example.com points to. */
  wwwCname: string;
}

export interface HostingProvider {
  readonly id: string;
  /** The DNS values this host wants for a domain (they can differ per domain). */
  target(name: string): Promise<HostTarget>;
  /** Start serving this name (and its www form). Safe to repeat. */
  addDomain(name: string): Promise<void>;
  domainStatus(name: string): Promise<HostedDomainStatus>;
  /** Stop serving this name. Safe to repeat. */
  removeDomain(name: string): Promise<void>;
}
