import { Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import PropertyPreview from "../components/PropertyPreview";
import ZonePreview from "../components/ZonePreview";

export default function AppRoutes({ realStates, loading, onManage }) {
  const navigate = useNavigate();

  function PropertyRoute() {
    const { realStateId } = useParams();
    const item = realStates.find((value) => String(value.id) === realStateId);
    if (loading) return <Loading text="Loading real state..." />;
    if (!item) return <Loading text="Real state not found." />;
    return <PropertyPreview item={item} onZoneClick={(zone) => navigate(`/real-state/${item.id}/zone/${zone.id}`)} onBack={onManage} />;
  }

  function ZoneRoute() {
    const { realStateId, zoneId } = useParams();
    const item = realStates.find((value) => String(value.id) === realStateId);
    const zone = item?.zones?.find((value) => String(value.id) === zoneId);
    if (loading) return <Loading text="Loading zone..." />;
    if (!item || !zone) return <Loading text="Zone not found." />;
    return <ZonePreview realState={item} zone={zone} onBack={() => navigate("/")} />;
  }

  function PublicPage() {
    if (loading) return <Loading text="Loading real state..." />;
    if (!realStates.length) return <Loading text="Real state information is not available yet." />;
    const item = realStates[0];
    return <PropertyPreview item={item} onZoneClick={(zone) => navigate(`/real-state/${item.id}/zone/${zone.id}`)} />;
  }

  return <Routes><Route path="/" element={<PublicPage />} /><Route path="/real-state/:realStateId" element={<PropertyRoute />} /><Route path="/real-state/:realStateId/zone/:zoneId" element={<ZoneRoute />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes>;
}

function Loading({ text }) {
  return <main className="grid min-h-screen place-items-center bg-slate-50 p-6"><p>{text}</p></main>;
}
