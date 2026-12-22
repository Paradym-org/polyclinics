export default function RealStateFields({ editingId, realState, setRealState }) {
  function fileName(value) {
    if (!value) return "";
    if (typeof value === "string") {
      return decodeURIComponent(value.split("/").filter(Boolean).pop()).replace(/\?.*$/, "");
    }
    return value.name || "";
  }

  return (
    <fieldset className="mb-5 rounded-xl border border-slate-200 p-5">
      <legend className="px-2 text-sm font-extrabold text-slate-600">Real state</legend>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm font-bold text-slate-600">Name
          <input className="h-11 rounded-lg border border-slate-200 px-3" value={realState.name} onChange={(event) => setRealState((current) => ({ ...current, name: event.target.value }))} required />
        </label>
        <label className="flex flex-col gap-2 text-sm font-bold text-slate-600">Real-state image
          <input className="block h-11 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm" type="file" accept="image/*" onChange={(event) => setRealState((current) => ({ ...current, image: event.target.files[0] || null }))} required={!editingId} />
          {editingId && realState.existingImage && <p className="text-xs text-slate-500">Current: {fileName(realState.existingImage)}</p>}
        </label>
      </div>
    </fieldset>
  );
}
