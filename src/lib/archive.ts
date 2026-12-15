import { BlobReader, BlobWriter, ZipReader, type FileEntry } from "@zip.js/zip.js";

const formats: Record<string, string> = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp",
  heic: "image/heic", avif: "image/avif", mp4: "video/mp4", mov: "video/quicktime",
};
export const groups = ["Stories", "Profile pictures", "Archived posts", "Posts and Reels"] as const;
export type ArchiveItem = {
  group: typeof groups[number];
  name: string;
  path: string;
  mime: string;
  entry: FileEntry;
};

function category(path: string) {
  const parts = path.toLowerCase().split("/").slice(0, -1);
  if (parts.some(part => /^(messages|inbox|chats|__macosx|\.\.)$/.test(part))) return;
  for (const part of parts.reverse()) {
    const folder = part.replace(/[-_ ]/g, "");
    if (/^(archived)?(stories|story|storyarchive|storyhighlights|highlights)$/.test(folder)) return groups[0];
    if (/^profile(photos?|pictures?|pics?)$/.test(folder)) return groups[1];
    if (/^(archivedposts|postsarchive|archivedmedia|archive)$/.test(folder)) return groups[2];
    if (/^(posts|reels|igtv|videos)$/.test(folder)) return groups[3];
  }
}

export async function openExport(file: Blob) {
  const zip = new ZipReader(new BlobReader(file), { useWebWorkers: false });
  const items: ArchiveItem[] = [];
  try {
    for await (const entry of zip.getEntriesGenerator()) {
      if (entry.directory || entry.encrypted || !entry.uncompressedSize) continue;
      const path = entry.filename.replaceAll("\\", "/");
      const name = path.split("/").pop() || "";
      const ext = name.match(/\.(\w+)$/)?.[1].toLowerCase();
      const group = category(path);
      if (!group || name.startsWith(".") || !ext || !Object.hasOwn(formats, ext)) continue;
      items.push({ path, name, group, mime: formats[ext], entry });
    }
    return { items, close: () => zip.close() };
  } catch (error) {
    await zip.close();
    throw error;
  }
}

export async function readMedia({ entry, mime }: ArchiveItem) {
  const limit = 300 * 1024 * 1024;
  if (entry.uncompressedSize > limit) throw new Error("File too large");
  const blob = await entry.getData(new BlobWriter(mime), {
    checkSignature: true,
    useWebWorkers: false,
    onprogress(size) {
      if (size > limit || size > entry.uncompressedSize) throw new Error("Invalid size");
    },
  });
  if (blob.size !== entry.uncompressedSize) throw new Error("Incomplete media");
  return blob;
}
