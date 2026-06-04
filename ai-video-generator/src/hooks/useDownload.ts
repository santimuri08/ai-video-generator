"use client";

import { useState } from "react";
import { toast } from "sonner";

export function useDownload() {
  const [downloading, setDownloading] = useState(false);

  async function download(url: string, filename: string) {
    if (!url) return;
    setDownloading(true);

    try {
      let fetchUrl = url;
      // Only proxy external URLs — local /api/media URLs we fetch directly
      if (!url.startsWith("/") && !url.startsWith(window.location.origin)) {
        fetchUrl = "/api/download?url=" + encodeURIComponent(url) + "&filename=" + encodeURIComponent(filename);
      }

      const response = await fetch(fetchUrl);
      if (!response.ok) {
        throw new Error("Download failed: " + response.status);
      }

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(function () {
        URL.revokeObjectURL(blobUrl);
      }, 1000);

      toast.success("Downloaded");
    } catch (err) {
      console.error("Download error:", err);
      toast.error("Download failed. Try again.");
    } finally {
      setDownloading(false);
    }
  }

  return { download, downloading };
}
