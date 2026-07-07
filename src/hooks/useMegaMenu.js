import { useState } from 'react';

// Shared hook — use this in any screen that shows the Header
// so the mega menu drawer works consistently everywhere.
export default function useMegaMenu() {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [drawerCategory, setDrawerCategory] = useState(null);

  const openDrawer = (cat) => {
    setDrawerCategory(cat);
    setDrawerVisible(true);
  };

  const closeDrawer = () => setDrawerVisible(false);

  return { drawerVisible, drawerCategory, openDrawer, closeDrawer };
}