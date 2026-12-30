/** "Not found" on a customer's own domain: plain, with no Start50 pages or menus. */
export default function DomainNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-6 text-center">
      <title>Page not found</title>
      <meta name="robots" content="noindex" />
      <div className="max-w-md">
        <h1 className="text-2xl font-bold text-neutral-900">Page not found</h1>
        <p className="mt-3 text-neutral-600">There is nothing at this address.</p>
        <a href="/" className="mt-6 inline-block text-sm font-semibold text-neutral-900 underline">Go to the home page</a>
      </div>
    </main>
  );
}
