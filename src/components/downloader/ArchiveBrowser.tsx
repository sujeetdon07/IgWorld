"use client";

import { useEffect, useRef, useState } from "react";
import { Archive, Download, X } from "lucide-react";
import type { ArchiveItem, openExport } from "@/lib/archive";

type Export = Awaited<ReturnType<typeof openExport>>;
const action = "inline-flex items-center justify-center gap-2 rounded-xl btn-gradient-insta px-4 py-3 text-sm font-semibold cursor-pointer";

export function ArchiveBrowser() {
  const [archive, setArchive] = useState<Export>();
  const [group, setGroup] = useState("All");
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<{ item: ArchiveItem; url: string }>();
  const [size, setSize] = useState("");
  const generation = useRef(0);
  useEffect(() => () => { generation.current++; }, []);
  useEffect(() => () => { void archive?.close(); }, [archive]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url); }, [preview]);

  function resetSelection() {
    generation.current++;
    setError("");
    setBusy("");
    setPreview(undefined);
    setSize("");
  }

  async function selectFile(file: File) {
    resetSelection();
    setArchive(undefined);
    setGroup("All");
    setPage(0);
    const id = generation.current;
    setBusy("Reading file list…");
    try {
      const { openExport } = await import("@/lib/archive");
      const data = await openExport(file);
      if (generation.current !== id) return void data.close();
      if (data.items.length) setArchive(data);
      else {
        void data.close();
        setError("No supported media found. Check the export includes photos and videos, or try another ZIP from the export.");
      }
    } catch {
      if (generation.current === id) setError("This ZIP could not be opened. Try a complete, unencrypted Instagram export.");
    } finally {
      if (generation.current === id) setBusy("");
    }
  }

  async function choose(item: ArchiveItem) {
    resetSelection();
    const id = generation.current;
    setBusy("Preparing your file…");
    try {
      const { readMedia } = await import("@/lib/archive");
      const blob = await readMedia(item);
      if (generation.current === id) setPreview({ item, url: URL.createObjectURL(blob) });
    } catch {
      if (generation.current === id) setError("Could not read this file. For damaged files or files over 300 MB, open the ZIP on your device.");
    } finally {
      if (generation.current === id) setBusy("");
    }
  }

  const items = archive?.items || [];
  const filtered = group === "All" ? items : items.filter(item => item.group === group);
  const pageSize = 10;
  const pages = Math.ceil(filtered.length / pageSize);
  return (
    <section id="open-export" className="product-card p-5 sm:p-7 space-y-4 scroll-mt-24 text-sm">
      <h2 className="flex items-center gap-2 !pt-0"><Archive aria-hidden />Open your Instagram ZIP</h2>
      <p>Find Stories, profile pictures and posts in your export. Your ZIP stays on this device. Downloads keep the exact bytes and resolution Instagram included.</p>
      <div className="flex flex-wrap items-center gap-3">
        <label className={action + " focus-within:ring-2 ring-pink-500"}>
          {archive ? "Choose another ZIP" : "Choose ZIP file"}
          <input className="sr-only" type="file" accept=".zip,application/zip" onChange={e => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void selectFile(file);
          }} />
        </label>
        {archive && <button className="inline-flex items-center gap-1" onClick={() => { resetSelection(); setArchive(undefined); }}>
          <X size={16} /> Close archive
        </button>}
      </div>
      <p role="status">{busy || error || (archive ? filtered.length + " files" : "Up to 300 MB per media file. Open each ZIP separately.")}</p>
      {archive && <>
        <div className="flex flex-wrap gap-2">
          {["All", ...new Set(items.map(item => item.group))].map(label => (
            <button key={label} aria-pressed={group === label} className="rounded-full border border-[var(--border-subtle)] px-3 py-1.5 aria-pressed:bg-pink-700 aria-pressed:text-white"
              onClick={() => { resetSelection(); setGroup(label); setPage(0); }}>{label}</button>
          ))}
        </div>
        {preview && <div className="rounded-xl bg-[var(--bg-subtle)] p-3 space-y-3 text-center">
          {preview.item.mime.startsWith("video/") ? (
            <video key={preview.url} src={preview.url} controls playsInline preload="metadata" className="mx-auto max-h-72 max-w-full"
              onLoadedMetadata={e => setSize(e.currentTarget.videoWidth + " × " + e.currentTarget.videoHeight + " px")}
              onError={() => setSize("Preview unavailable in this browser")} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={preview.url} src={preview.url} alt={preview.item.name} className="mx-auto max-h-72 max-w-full object-contain"
              onLoad={e => setSize(e.currentTarget.naturalWidth + " × " + e.currentTarget.naturalHeight + " px")}
              onError={() => setSize("Preview unavailable in this browser")} />
          )}
          <p className="break-all">{preview.item.name} · {size}</p>
          <a className={action} href={preview.url} download={preview.item.name}><Download size={16} /> Save original file</a>
        </div>}
        <ul className="divide-y divide-[var(--border-subtle)]">
          {filtered.slice(page * pageSize, (page + 1) * pageSize).map(({ path, entry }, i) => (
            <li key={path + i}>
              <button disabled={!!busy} className="flex items-center justify-between w-full gap-3 text-left py-3 hover:text-pink-600"
                onClick={() => choose(filtered[page * pageSize + i])}>
                <span className="break-all">{path}</span>
                <span className="shrink-0 text-xs">{Math.ceil(entry.uncompressedSize / 1024).toLocaleString()} KB · Open</span>
              </button>
            </li>
          ))}
        </ul>
        {pages > 1 && <div className="flex justify-between">
          <button disabled={!page} onClick={() => { resetSelection(); setPage(page - 1); }}>Previous</button>
          <span>{page + 1} / {pages}</span>
          <button disabled={page + 1 === pages} onClick={() => { resetSelection(); setPage(page + 1); }}>Next</button>
        </div>}
      </>}
    </section>
  );
}
