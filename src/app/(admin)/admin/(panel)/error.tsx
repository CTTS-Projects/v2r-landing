"use client";

export default function PanelError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="ad-card mx-auto mt-10 max-w-lg p-8 text-center">
      <h1 className="text-2xl font-semibold tracking-[-0.03em]">This page didn’t load</h1>
      <p className="mt-2 text-muted">The database didn’t answer. It’s usually back within a few seconds. If this keeps happening, check that it’s running in your Vercel project’s Storage tab.</p>
      <button type="button" onClick={retry} className="ad-btn is-main mt-6">
        Try again
      </button>
    </div>
  );
}
