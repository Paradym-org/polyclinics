import { useState } from "react";
import { apiBaseUrl, mediaUrl } from "../config/api";

export default function PropertyPreview({ item, onZoneClick, onBack }) {
  return (
    <main className="min-h-screen bg-slate-50">
      <header className="flex min-h-20 items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
        {onBack && <button type="button" className="font-bold text-blue-700" onClick={onBack}>← Back</button>}
        <div className="flex flex-col items-center gap-1">
          <img src="/logo.PNG" alt="Global Polyclinics" className="h-16 w-auto object-contain" />
          <div className="text-[11px] font-bold tracking-[0.16em] text-blue-600">GLOBAL POLYCLINICS</div>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-8">
        {item.image && <img className="mb-8 h-[320px] w-full rounded-2xl bg-slate-100 object-contain p-2 shadow-sm sm:h-[420px]" src={mediaUrl(item.image)} alt={item.name} />}

        <div className="mb-5">
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900 sm:text-4xl">{item.name}</h1>
        </div>

        {item.zones?.length ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {item.zones.map((zone) => (
              <button type="button" key={zone.id} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl" onClick={() => onZoneClick(zone)}>
                {zone.image && <img className="h-56 w-full bg-slate-100 object-contain p-2" src={mediaUrl(zone.image)} alt={zone.name} />}
                <ZoneCardContent zone={zone} />
              </button>
            ))}
          </div>
        ) : <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-500">No zones have been added.</p>}

        <ExpressInterestCard realStateId={item.id} zones={item.zones || []} />
      </div>
    </main>
  );
}

function ExpressInterestCard({ realStateId, zones }) {
  const [zoneId, setZoneId] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submitInterest(event) {
    event.preventDefault();
    setStatus("");

    if (!zoneId || !contact.trim() || !message.trim()) {
      setStatus("Please select a zone, enter a phone number or email, and add a short inquiry.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${apiBaseUrl}/interests/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact: contact.trim(), message: message.trim(), real_state: realStateId, zone: zoneId }),
      });
      const data = await response.json();
      if (!response.ok) {
        const error = data.contact?.[0] || data.message?.[0] || data.detail || "Unable to submit the request.";
        throw new Error(error);
      }
      setContact("");
      setMessage("");
      setStatus("Your interest has been submitted successfully. We will contact you soon.");
    } catch (error) {
      setStatus(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section dir="ltr" className="mt-8 overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
      <div className="border-b border-blue-100 bg-blue-50 px-5 py-5 sm:px-7">
        <p className="text-xs font-extrabold tracking-[0.16em] text-blue-600">EXPRESS INTEREST</p>
        <h2 className="mt-1 text-2xl font-extrabold text-slate-900">Register your interest</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">Contact the project developer and specify the unit you are interested in or ask any question about the project.</p>
      </div>

      <form className="grid gap-4 p-5 sm:p-7" onSubmit={submitInterest}>
        <label className="grid gap-2 text-sm font-bold text-slate-700">
          Interested zone
          <select
            value={zoneId}
            onChange={(event) => setZoneId(event.target.value)}
            className="h-12 rounded-lg border border-slate-200 px-4 text-left font-normal outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            required
          >
            <option value="">Select a zone</option>
            {zones.map((zone) => (
              <option key={zone.id} value={zone.id}>{zone.name}</option>
            ))}
          </select>
        </label>

        <label className="grid gap-2 text-sm font-bold text-slate-700">
          Phone number or email
          <input
            type="text"
            value={contact}
            onChange={(event) => setContact(event.target.value)}
            placeholder="Example: 0100 123 4567 or name@example.com"
            className="h-12 rounded-lg border border-slate-200 px-4 text-left font-normal outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <label className="grid gap-2 text-sm font-bold text-slate-700">
          Unit details or inquiry
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Describe the unit you want or enter any project question or detail"
            rows="4"
            className="resize-none rounded-lg border border-slate-200 px-4 py-3 text-left font-normal outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />
        </label>

        {status && <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700">{status}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="h-12 rounded-lg bg-blue-700 px-5 font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Sending..." : "Express Interest"}
        </button>
      </form>
    </section>
  );
}

function ZoneCardContent({ zone }) {
  const areas = [
    ["Net area", zone.net_area], ["Gross area", zone.gross_area],
    ["Utility area", zone.utility_area], ["Billable area", zone.billable_area],
  ];

  return (
    <div className="p-5">
      <h2 className="text-xl font-extrabold text-slate-900 group-hover:text-blue-700">{zone.name}</h2>
      <p className="mt-1 text-sm text-slate-500">{zone.suggested_use}</p>
      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-100 pt-4">
        {areas.map(([label, value]) => <div className="text-xs text-slate-500" key={label}>{label}<strong className="mt-1 block text-sm text-slate-900">{value} m²</strong></div>)}
      </div>
      <div className="mt-4 text-right text-sm font-bold text-blue-700">View zone →</div>
    </div>
  );
}
