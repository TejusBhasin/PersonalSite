import { useEffect, useState } from "react";
import { ArrowUpDown, Play } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PhotoGrid from "@/components/photos/PhotoGrid";
import RotationViewer from "@/components/photos/RotationViewer";
import PageShell from "@/components/site/PageShell";

export default function PhotoAlbum() {
  const [photos, setPhotos] = useState(null);
  const [rotation, setRotation] = useState(null);
  const [flipped, setFlipped] = useState(true);
  // Whatever order the album comes in, this flips it end to end.
  const ordered = photos ? (flipped ? [...photos].reverse() : photos) : null;

  useEffect(() => {
    let active = true;
    base44.functions
      .invoke("listPhotos", {})
      .then((res) => {
        const payload = res?.data ?? res;
        if (active) setPhotos(payload?.photos ?? []);
      })
      .catch(() => {
        if (active) setPhotos([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const disabled = !photos || photos.length === 0;

  return (
    <PageShell
      eyebrow="Photography"
      title="Album"
      lede="Shots I have taken and edited. Tap any frame to open it full size."
      wide
      actions={
        <>
          <button
            type="button"
            onClick={() => setFlipped((value) => !value)}
            disabled={disabled}
            className="btn-outline disabled:opacity-40"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            Flip order
          </button>
          <button
            type="button"
            onClick={() => setRotation(0)}
            disabled={disabled}
            className="btn-solid disabled:opacity-40"
          >
            <Play className="h-3.5 w-3.5" />
            Rotation mode
          </button>
        </>
      }
    >
      {photos === null ? (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-4">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((key) => (
            <div key={key} className="aspect-square animate-pulse border border-border bg-muted/60" />
          ))}
        </div>
      ) : photos.length === 0 ? (
        <p className="text-[13px] text-muted-foreground">No photos in the album yet.</p>
      ) : (
        <PhotoGrid photos={ordered} onOpen={setRotation} />
      )}

      {rotation !== null && photos && photos.length > 0 && (
        <RotationViewer
          photos={ordered}
          index={rotation}
          onIndex={setRotation}
          onClose={() => setRotation(null)}
        />
      )}
    </PageShell>
  );
}