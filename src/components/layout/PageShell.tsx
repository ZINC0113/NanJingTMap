import Sidebar from '@/components/sidebar/Sidebar';
import MapContainer from '@/components/map/MapContainer';
import DetailSheet from '@/components/detail/DetailSheet';
import { useLoadAllData } from '@/hooks/useData';

export default function PageShell() {
  useLoadAllData();

  return (
    <div className="h-screen w-screen flex overflow-hidden">
      <Sidebar />
      <MapContainer />
      <DetailSheet />
    </div>
  );
}
