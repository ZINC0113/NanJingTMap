import { BrowserRouter, Routes, Route } from 'react-router-dom';
import PageShell from '@/components/layout/PageShell';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import DetailPage from '@/pages/DetailPage';
import CommunityPage from '@/pages/CommunityPage';
import MyTravelsPage from '@/pages/MyTravelsPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PageShell />} />
        <Route path="/attraction/:id" element={<DetailPage type="attraction" />} />
        <Route path="/restaurant/:id" element={<DetailPage type="restaurant" />} />
        <Route path="/street/:id" element={<DetailPage type="street" />} />
        <Route path="/route/:id" element={<DetailPage type="route" />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route path="/my-travels" element={<MyTravelsPage />} />
      </Routes>
    </BrowserRouter>
  );
}
