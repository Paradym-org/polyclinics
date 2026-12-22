export default function RoomsFields({ zone, zoneIndex, updateRoom, addRoom, removeRoom }) {
  return (
    <>
      <div className="my-5 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">Rooms</h3>
        <button type="button" className="px-1 py-1 font-bold text-blue-700" onClick={() => addRoom(zoneIndex)}>+ Add room</button>
      </div>
      {zone.rooms.map((room, roomIndex) => (
        <div className="mb-2 grid grid-cols-1 items-end gap-3 rounded-lg bg-slate-50 p-3 md:grid-cols-[1fr_140px_2fr_auto]" key={roomIndex}>
          <label className="flex flex-col gap-2 text-sm font-bold text-slate-600">Room number<input className="h-11 rounded-lg border border-slate-200 px-3" value={room.room_number} onChange={(event) => updateRoom(zoneIndex, roomIndex, "room_number", event.target.value)} required /></label>
          <label className="flex flex-col gap-2 text-sm font-bold text-slate-600">Net area<input className="h-11 rounded-lg border border-slate-200 px-3" type="number" step="0.01" value={room.net_area} onChange={(event) => updateRoom(zoneIndex, roomIndex, "net_area", event.target.value)} required /></label>
          <label className="flex flex-col gap-2 text-sm font-bold text-slate-600">Description<input className="h-11 rounded-lg border border-slate-200 px-3" value={room.description} onChange={(event) => updateRoom(zoneIndex, roomIndex, "description", event.target.value)} /></label>
          <button type="button" className="min-h-11 rounded-lg bg-red-50 px-3 text-sm font-bold text-red-700 disabled:opacity-40" onClick={() => removeRoom(zoneIndex, roomIndex)} disabled={zone.rooms.length === 1}>Remove</button>
        </div>
      ))}
    </>
  );
}
