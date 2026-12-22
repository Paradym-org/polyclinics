import { useEffect, useState } from "react";
import { authenticatedFetch } from "../utils/apiFetch";
import { apiBaseUrl } from "../config/api";
import { emptyRealState, emptyRoom, emptyZone } from "../utils/formDefaults";

export function useRealStateManager(tokens, setTokens, realStates, setRealStates, location, startOnManage) {
  const [realState, setRealState] = useState(emptyRealState);
  const [editingId, setEditingId] = useState(null);
  const [removedAttachmentIds, setRemovedAttachmentIds] = useState([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (location.pathname === "/manage" && startOnManage && realStates.length === 1 && !editingId) {
      void startEditing(realStates[0]);
    }
  }, [location.pathname, realStates, startOnManage]);

  function updateZone(index, field, value) {
    setRealState((current) => ({ ...current, zones: current.zones.map((zone, i) => i === index ? { ...zone, [field]: value } : zone) }));
  }

  function updateRoom(zoneIndex, roomIndex, field, value) {
    setRealState((current) => ({ ...current, zones: current.zones.map((zone, i) => i !== zoneIndex ? zone : { ...zone, rooms: zone.rooms.map((room, j) => j === roomIndex ? { ...room, [field]: value } : room) }) }));
  }

  function addZone() { setRealState((current) => ({ ...current, zones: [...current.zones, emptyZone()] })); }
  function removeZone(index) { setRealState((current) => ({ ...current, zones: current.zones.filter((_, i) => i !== index) })); }
  function addRoom(index) { setRealState((current) => ({ ...current, zones: current.zones.map((zone, i) => i === index ? { ...zone, rooms: [...zone.rooms, emptyRoom()] } : zone) })); }
  function removeRoom(zoneIndex, roomIndex) { setRealState((current) => ({ ...current, zones: current.zones.map((zone, i) => i === zoneIndex ? { ...zone, rooms: zone.rooms.filter((_, j) => j !== roomIndex) } : zone) })); }

  async function startEditing(item) {
    const response = await authenticatedFetch(`${apiBaseUrl}/real-states/${item.id}/`, tokens, setTokens);
    const data = await response.json();
    if (!response.ok) throw new Error(JSON.stringify(data));
    setEditingId(data.id);
    setRemovedAttachmentIds([]);
    setRealState({ name: data.name, image: null, existingImage: data.image, zones: data.zones.map((zone, zoneIndex) => ({ id: zone.id, name: zone.name, suggested_use: zone.suggested_use, net_area: zone.net_area, gross_area: zone.gross_area, utility_area: zone.utility_area, billable_area: zone.billable_area, price_per_m: zone.price_per_m, image: null, existingImage: zone.image, details_image: null, existingDetailsImage: zone.details_image, hero_vid: null, existingHeroVid: zone.hero_vid, attachments: [], attachmentTitles: [], existingAttachments: (data.zones[zoneIndex]?.attachments || []).map((attachment) => ({ ...attachment, title: attachment.title || nameWithoutExtension(fileNameFromUrl(attachment.file)) })), rooms: zone.rooms.map((room) => ({ id: room.id, room_number: room.room_number, net_area: room.net_area, description: room.description || "" })) })) });
  }

  async function submitRealState(event) {
    event.preventDefault();
    setStatus("Saving...");
    const zones = realState.zones.map((zone, index) => {
      const { image, details_image, hero_vid, attachments, attachmentTitles, existingImage, existingDetailsImage, existingHeroVid, existingAttachments, ...zoneData } = zone;
      return {
        ...zoneData,
        attachment_titles: attachmentTitles || [],
        existing_attachment_titles: (existingAttachments || []).map((attachment) => ({ id: attachment.id, title: attachment.title || "" })),
        removed_attachment_ids: removedAttachmentIds.filter((item) => item.zoneIndex === index).map((item) => item.id),
        rooms: zone.rooms,
      };
    });

    const formData = new FormData();
    formData.append("name", realState.name);
    if (realState.image) formData.append("image", realState.image);
    formData.append("zones", JSON.stringify(zones));
    realState.zones.forEach((zone, index) => {
      if (zone.image) formData.append(`zone_${index}_image`, zone.image);
      if (zone.details_image) formData.append(`zone_${index}_details_image`, zone.details_image);
      if (zone.hero_vid) formData.append(`zone_${index}_hero_vid`, zone.hero_vid);
      zone.attachments.forEach((file) => formData.append(`zone_${index}_attachments`, file));
    });

    try {
      const url = editingId ? `${apiBaseUrl}/real-states/${editingId}/` : `${apiBaseUrl}/real-states/create/`;
      const response = await authenticatedFetch(url, tokens, setTokens, { method: editingId ? "PATCH" : "POST", body: formData });
      const data = await response.json();
      if (!response.ok) throw new Error(JSON.stringify(data));
      setStatus(editingId ? "Real state updated successfully." : "Real state saved successfully.");
      setRealStates((current) => editingId ? current.map((item) => item.id === data.id ? data : item) : [data]);
      setRealState((current) => ({
        ...current,
        zones: current.zones.map((zone, index) => ({
          ...zone,
          attachments: [],
          attachmentTitles: [],
          existingAttachments: data.zones[index]?.attachments || zone.existingAttachments || [],
        })),
      }));
      setEditingId(data.id);
    } catch (error) { setStatus(error.message); }
  }

  function fileNameFromUrl(value) {
    if (!value) return "";
    return decodeURIComponent(value.split("/").filter(Boolean).pop()).replace(/\?.*$/, "");
  }

  function nameWithoutExtension(value) {
    return String(value || "").replace(/\.[^/.]+$/, "");
  }

  return { realState, setRealState, editingId, status, startEditing, submitRealState, updateZone, updateRoom, addZone, removeZone, addRoom, removeRoom };
}
