import { useEffect, useState } from "react";
import { mediaUrl } from "../config/api";

export default function ZonePreview({ realState, zone, onBack }) {
  const stats = [
    ["Net area", zone.net_area, "m²"], ["Gross area", zone.gross_area, "m²"],
    ["Utility area", zone.utility_area, "m²"], ["Billable area", zone.billable_area, "m²"],
    ["Price per m²", zone.price_per_m, ""],
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="flex min-h-20 items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
        <button type="button" className="font-bold text-blue-700" onClick={onBack}>← Back</button>
        <div className="flex flex-col items-center gap-1">
          <img src="/logo.PNG" alt="Global Polyclinics" className="h-16 w-auto object-contain" />
          <div className="text-[11px] font-bold tracking-[0.16em] text-blue-600">GLOBAL POLYCLINICS</div>
        </div>
      </header>
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-8">
        <ZoneImage zone={zone} />
        {zone.hero_vid && <video className="mb-8 max-h-[460px] w-full rounded-2xl bg-black" src={mediaUrl(zone.hero_vid)} controls />}
        <div className="grid grid-cols-1 gap-6">
          <section>
            <ZoneHeader zone={zone} />
            <StatsGrid stats={stats} />
            <RoomsList rooms={zone.rooms} />
          </section>
        </div>
        <AttachmentsGallery attachments={zone.attachments} />
      </div>
    </main>
  );
}

function ZoneImage({ zone }) {
  const image = zone.details_image || zone.image;
  return image ? <img className="mb-8 h-[320px] w-full rounded-2xl bg-slate-100 object-contain p-2 sm:h-[460px]" src={mediaUrl(image)} alt={zone.name} /> : null;
}

function ZoneHeader({ zone }) {
  return <><p className="text-xs font-extrabold tracking-[0.14em] text-blue-600">ZONE DETAILS</p><h1 className="mt-1 text-3xl font-extrabold text-slate-900 sm:text-4xl">{zone.name}</h1><p className="mt-3 text-lg text-slate-500">Suggested use: {zone.suggested_use}</p></>;
}

function StatsGrid({ stats }) {
  return <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-5">{stats.map(([label, value, unit]) => <div className="rounded-xl border border-slate-200 bg-white p-4" key={label}><div className="text-xs font-bold text-slate-500">{label}</div><div className="mt-1 text-lg font-extrabold text-slate-900">{value} {unit}</div></div>)}</div>;
}

function RoomsList({ rooms }) {
  return (
    <>
      <h2 className="mb-3 mt-8 text-xl font-extrabold text-slate-900">Rooms</h2>
      {rooms?.length ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          {rooms.map((room) => (
            <div className="grid grid-cols-[100px_130px_1fr] gap-3 border-b border-slate-100 px-4 py-4 last:border-b-0" key={room.id}>
              <strong className="text-slate-900">{room.room_number}</strong>
              <span className="text-slate-600">{room.net_area} m²</span>
              <span className="text-slate-500">{room.description || "—"}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-slate-200 bg-white p-4 text-slate-500">No rooms have been added.</p>
      )}
    </>
  );
}

function AttachmentsGallery({ attachments }) {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const imageAttachments = attachments?.filter((attachment) => isImage(attachment.file)) || [];

  useEffect(() => {
    if (selectedIndex === null) return;
    const closeOnEscape = (event) => event.key === "Escape" && setSelectedIndex(null);
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedIndex]);

  if (!attachments?.length) return null;

  return (
    <section className="mt-8">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold tracking-[0.14em] text-blue-600">GALLERY</p>
          <h2 className="mt-1 text-xl font-extrabold text-slate-900">Attachments</h2>
        </div>
        <span className="text-sm text-slate-500">{attachments.length} file{attachments.length === 1 ? "" : "s"}</span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
        {attachments.map((attachment) => {
          const url = mediaUrl(attachment.file);
          const name = attachment.title || fileName(attachment.file);
          const imageIndex = imageAttachments.findIndex((item) => item.id === attachment.id);

          if (isImage(attachment.file)) {
            return (
              <button
                type="button"
                key={attachment.id}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white p-1 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                onClick={() => setSelectedIndex(imageIndex)}
                aria-label={`Open ${name}`}
              >
                <img className="aspect-square w-full rounded-lg bg-slate-100 object-cover" src={url} alt={name} />
                <div className="truncate px-2 py-2 text-xs font-bold text-slate-600">{name}</div>
              </button>
            );
          }

          return (
            <a
              key={attachment.id}
              className="flex aspect-square flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-center text-blue-700 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              href={url}
              target="_blank"
              rel="noreferrer"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-2xl">{isVideo(attachment.file) ? "▶" : "PDF"}</span>
              <span className="line-clamp-2 w-full text-xs font-bold text-slate-600">{name}</span>
            </a>
          );
        })}
      </div>

      {selectedIndex !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4" role="dialog" aria-modal="true" onClick={() => setSelectedIndex(null)}>
          <button type="button" className="absolute right-5 top-5 rounded-full bg-white px-4 py-2 font-bold text-slate-900" onClick={() => setSelectedIndex(null)}>Close</button>
          {selectedIndex > 0 && <button type="button" className="absolute left-4 rounded-full bg-white px-4 py-3 text-xl font-bold text-slate-900" onClick={(event) => { event.stopPropagation(); setSelectedIndex(selectedIndex - 1); }}>‹</button>}
          {selectedIndex < imageAttachments.length - 1 && <button type="button" className="absolute right-4 rounded-full bg-white px-4 py-3 text-xl font-bold text-slate-900" onClick={(event) => { event.stopPropagation(); setSelectedIndex(selectedIndex + 1); }}>›</button>}
          <img
            className="max-h-[88vh] max-w-full rounded-xl object-contain"
            src={mediaUrl(imageAttachments[selectedIndex]?.file)}
            alt={imageAttachments[selectedIndex]?.title || fileName(imageAttachments[selectedIndex]?.file)}
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
}

function isImage(value) {
  const path = (value || "").split(/[?#]/, 1)[0];
  return /\.(avif|bmp|gif|jpe?g|png|svg|webp)$/i.test(path);
}

function isVideo(value) {
  return /\.(m4v|mkv|mov|mp4|webm)$/i.test(value || "");
}

function fileName(value) {
  if (!value) return "Attachment";
  return decodeURIComponent(value.split("/").filter(Boolean).pop()).replace(/\?.*$/, "").replace(/\.[^/.]+$/, "");
}
