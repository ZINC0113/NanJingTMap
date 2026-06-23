import { useEffect } from 'react';
import { useAppStore } from '@/store/appStore';
import {
  fetchAttractions, fetchRestaurants, fetchRoutes, fetchStreets,
  fetchMyBookmarks, fetchMyProfile,
} from '@/api';

export function useLoadAllData() {
  const { setAttractions, setRestaurants, setRoutes, setStreets, setDataLoading } = useAppStore();
  const token = useAppStore((s) => s.token);
  const setBookmarks = useAppStore((s) => s.setBookmarks);
  const setProfile = useAppStore((s) => s.setProfile);

  useEffect(() => {
    const load = async () => {
      setDataLoading(true);
      await Promise.allSettled([
        fetchAttractions().then(setAttractions),
        fetchRestaurants().then(setRestaurants),
        fetchRoutes().then(setRoutes),
        fetchStreets().then(setStreets),
      ]);
      setDataLoading(false);
    };
    load().catch(() => setDataLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 登录后加载用户数据
  useEffect(() => {
    if (token) {
      fetchMyBookmarks().then(setBookmarks).catch(console.error);
      fetchMyProfile().then(setProfile).catch(console.error);
    }
  }, [token, setBookmarks, setProfile]);
}
