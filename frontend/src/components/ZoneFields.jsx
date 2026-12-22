export default function ZoneFields({ zone, zoneIndex, editingId, updateZone, removeZone, canRemove }) {
  const fields = [["name", "Name"], ["suggested_use", "Suggested use"], ["net_area", "Net area"], ["gross_area", "Gross area"], ["utility_area", "Utility area"], ["billable_area", "Billable area"], ["price_per_m", "Price per m²"]];

  return (
    <fieldset className="relative mb-5 rounded-xl border border-slate-200 p-5">
      <legend className="px-2 text-sm font-extrabold text-slate-600">Zone {zoneIndex + 1}</legend>
      <button type="button" className="absolute right-3 top-[-14px] rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-red-700 sm:static sm:ml-auto sm:mb-3 sm:block" onClick={() => removeZone(zoneIndex)} disabled={!canRemove}>Remove zone</button>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {fields.map(([field, label]) => <ZoneInput key={field} label={label} field={field} zone={zone} onChange={updateZone} zoneIndex={zoneIndex} />)}
        <FileInput label="Card image" onChange={(file) => updateZone(zoneIndex, "image", file)} required={!editingId} current={zone.existingImage} />
        <FileInput label="Details page image" onChange={(file) => updateZone(zoneIndex, "details_image", file)} required={!editingId} current={zone.existingDetailsImage} />
        <FileInput label="Hero video" accept="video/*" onChange={(file) => updateZone(zoneIndex, "hero_vid", file)} current={zone.existingHeroVid} />
        <AttachmentInput zone={zone} zoneIndex={zoneIndex} updateZone={updateZone} />
      </div>
    </fieldset>
  );
}

function ZoneInput({ label, field, zone, zoneIndex, onChange }) {
  const isNumber = field.includes("area") || field === "price_per_m";
  return <label className="flex flex-col gap-2 text-sm font-bold text-slate-600">{label}<input className="h-11 rounded-lg border border-slate-200 px-3" type={isNumber ? "number" : "text"} step="0.01" value={zone[field]} onChange={(event) => onChange(zoneIndex, field, event.target.value)} required /></label>;
}

function FileInput({ label, accept = "image/*", onChange, required, current }) {
  return <label className="flex flex-col gap-2 text-sm font-bold text-slate-600">{label}<input className="block h-11 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm" type="file" accept={accept} onChange={(event) => onChange(event.target.files[0] || null)} required={required} />{current && <p className="text-xs text-slate-500">Current: {fileName(current)}</p>}</label>;
}

function AttachmentInput({ zone, zoneIndex, updateZone }) {
  const selectedFiles = zone.attachments || [];
  const attachmentTitles = zone.attachmentTitles || [];

  function addFiles(event) {
    const newFiles = Array.from(event.target.files || []);
    const combinedFiles = [...selectedFiles, ...newFiles];
    const combinedTitles = [...attachmentTitles, ...newFiles.map((file) => nameWithoutExtension(file.name))];
    const uniqueIndexes = combinedFiles
      .map((file, index) => ({ file, index }))
      .filter(({ file, index }, _, items) => items.findIndex(({ file: candidate }) =>
        candidate.name === file.name && candidate.size === file.size && candidate.lastModified === file.lastModified
      ) === index)
      .map(({ index }) => index);
    updateZone(zoneIndex, "attachments", uniqueIndexes.map((index) => combinedFiles[index]));
    updateZone(zoneIndex, "attachmentTitles", uniqueIndexes.map((index) => combinedTitles[index]));
    event.target.value = "";
  }

  function removeFile(fileIndex) {
    updateZone(zoneIndex, "attachments", selectedFiles.filter((_, index) => index !== fileIndex));
    updateZone(zoneIndex, "attachmentTitles", attachmentTitles.filter((_, index) => index !== fileIndex));
  }

  function updateAttachmentTitle(fileIndex, title) {
    updateZone(zoneIndex, "attachmentTitles", attachmentTitles.map((value, index) => index === fileIndex ? title : value));
  }

  function updateExistingTitle(attachmentId, title) {
    updateZone(zoneIndex, "existingAttachments", (zone.existingAttachments || []).map((attachment) =>
      attachment.id === attachmentId ? { ...attachment, title } : attachment
    ));
  }

  return (
    <div className="flex flex-col gap-2 text-sm font-bold text-slate-600">
      <label className="flex flex-col gap-2">Add attachments
        <input className="block h-11 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm" type="file" multiple onChange={addFiles} />
      </label>
      {selectedFiles.length > 0 && (
        <div className="rounded-lg border border-blue-100 bg-blue-50/60 p-3">
          <p className="mb-2 text-xs font-bold text-blue-800">{selectedFiles.length} file{selectedFiles.length === 1 ? "" : "s"} ready to upload</p>
          <ul className="flex flex-col gap-2">
            {selectedFiles.map((file, index) => (
              <li className="flex items-center gap-2 text-xs font-normal text-slate-600" key={`${file.name}-${file.size}-${file.lastModified}`}>
                <input
                  className="min-w-0 flex-1 rounded border border-slate-200 px-2 py-1.5 font-bold"
                  value={attachmentTitles[index] ?? nameWithoutExtension(file.name)}
                  onChange={(event) => updateAttachmentTitle(index, event.target.value)}
                  aria-label={`Name for ${file.name}`}
                  placeholder="Attachment name"
                />
                <button type="button" className="shrink-0 font-bold text-red-700" onClick={() => removeFile(index)} aria-label={`Remove ${file.name}`}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {zone.existingAttachments?.length > 0 && (
        <div className="flex flex-col gap-2 rounded-lg border border-slate-200 p-3 text-xs font-normal text-slate-600">
          <p className="font-bold text-slate-700">Already uploaded:</p>
          {zone.existingAttachments.map((attachment) => (
            <input
              key={attachment.id}
              className="rounded border border-slate-200 px-2 py-1.5"
              value={attachment.title ? attachment.title : nameWithoutExtension(fileName(attachment.file))}
              onChange={(event) => updateExistingTitle(attachment.id, event.target.value)}
              aria-label="Attachment name"
            />
          ))}
        </div>
      )}
    </div>
  );
}

function nameWithoutExtension(value) {
  return String(value || "").replace(/\.[^/.]+$/, "");
}

function fileName(value) {
  if (!value) return "";
  if (typeof value === "string") {
    return decodeURIComponent(value.split("/").filter(Boolean).pop()).replace(/\?.*$/, "");
  }
  return value.name || "";
}
