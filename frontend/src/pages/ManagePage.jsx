import { useEffect, useState } from "react";
import RealStateFields from "../components/RealStateFields";
import ZoneFields from "../components/ZoneFields";
import RoomsFields from "../components/RoomsFields";
import { apiBaseUrl } from "../config/api";
import { authenticatedFetch } from "../utils/apiFetch";

export default function ManagePage(props) {
  const { realState, setRealState, editingId, submitRealState, status, updateZone, removeZone, updateRoom, addRoom, removeRoom, addZone, logout, navigate } = props;
  const [activeTab, setActiveTab] = useState("properties");
  const [interests, setInterests] = useState([]);
  const [interestStatus, setInterestStatus] = useState("");

  useEffect(() => {
    if (activeTab !== "interests") return;
    let active = true;
    setInterestStatus("Loading interests...");
    authenticatedFetch(`${apiBaseUrl}/interests/manage`, props.tokens, props.setTokens)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || "Unable to load interests.");
        if (active) {
          setInterests(data);
          setInterestStatus("");
        }
      })
      .catch((error) => active && setInterestStatus(error.message))
    return () => { active = false; };
  }, [activeTab, props.tokens, props.setTokens]);

  return (
    <main className="min-h-screen">
      <ManageHeader user={props.user} onPublic={() => navigate("/")} onLogout={logout} />
      <div className="mx-auto max-w-[1440px] p-4 lg:p-7">
        <nav className="mb-4 flex gap-2 rounded-xl border border-slate-200 bg-white p-2">
          <button type="button" onClick={() => setActiveTab("properties")} className={`min-h-10 rounded-lg px-4 font-bold ${activeTab === "properties" ? "bg-blue-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Properties</button>
          <button type="button" onClick={() => setActiveTab("interests")} className={`min-h-10 rounded-lg px-4 font-bold ${activeTab === "interests" ? "bg-blue-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Express Interests</button>
        </nav>

        {activeTab === "properties" ? (
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-7">
            <FormHeading editingId={editingId} />
            <form onSubmit={submitRealState}>
              <RealStateFields editingId={editingId} realState={realState} setRealState={setRealState} />
              {realState.zones.map((zone, zoneIndex) => (
                <div key={zoneIndex}>
                  <ZoneFields zone={zone} zoneIndex={zoneIndex} editingId={editingId} updateZone={updateZone} removeZone={removeZone} canRemove={realState.zones.length > 1} />
                  <RoomsFields zone={zone} zoneIndex={zoneIndex} updateRoom={updateRoom} addRoom={addRoom} removeRoom={removeRoom} />
                </div>
              ))}
              <button type="button" className="mb-4 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-4 font-bold text-blue-700" onClick={addZone}>+ Add zone</button>
              {status && <div className="mb-3 rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700">{status}</div>}
              <button type="submit" className="h-11 w-full rounded-lg bg-blue-700 px-5 font-bold text-white hover:bg-blue-800">{editingId ? "Update real state" : "Save real state"}</button>
            </form>
          </section>
        ) : (
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-7">
            <div className="mb-5">
              <div className="text-[10px] font-extrabold tracking-[0.14em] text-blue-600">CONTACT REQUESTS</div>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900">Express Interests</h2>
            </div>
            {interestStatus && <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">{interestStatus}</p>}
            {!interestStatus && !interests.length && <p className="rounded-lg border border-slate-200 p-5 text-slate-500">No interest requests have been submitted yet.</p>}
            <div className="grid gap-4">
              {interests.map((interest) => (
                <article key={interest.id} className="rounded-xl border border-slate-200 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500">Contact</p>
                      <p className="mt-1 font-bold text-blue-700">{interest.contact}</p>
                      <p className="mt-3 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500">Zone</p>
                      <h3 className="mt-1 font-extrabold text-slate-900">{interest.zone_name || "No zone selected"}</h3>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500">Submitted</p>
                      <time className="mt-1 block text-xs text-slate-600">{new Date(interest.created_date).toLocaleString()}</time>
                    </div>
                  </div>
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500">Requested unit / Project details</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{interest.message}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function ManageHeader({ user, onPublic, onLogout }) {
  return <header className="flex min-h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-5 py-4 sm:px-8"><div className="flex items-center gap-3"><img src="/logo.PNG" alt="Global Polyclinics" className="h-16 w-auto object-contain" /><div><div className="text-[11px] font-bold tracking-[0.16em] text-blue-600">GLOBAL POLYCLINICS</div><strong className="text-slate-900">Real-state management</strong></div></div><div className="flex items-center gap-3 text-sm text-slate-500"><button type="button" className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 font-bold text-blue-700" onClick={onPublic}>View public page</button><span className="hidden sm:inline">{user?.email}</span><button type="button" className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 font-bold text-blue-700" onClick={onLogout}>Logout</button></div></header>;
}

function FormHeading({ editingId }) {
  return <div className="mb-5"><div className="text-[10px] font-extrabold tracking-[0.14em] text-blue-600">{editingId ? "EDIT PROPERTY" : "NEW PROPERTY"}</div><div className="mt-1 flex items-center justify-between"><h2 className="text-2xl font-extrabold text-slate-900">{editingId ? "Edit real state" : "Add real state"}</h2></div></div>;
}
