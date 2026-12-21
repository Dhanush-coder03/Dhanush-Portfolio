import { useContext } from 'react';
import { PortfolioDataContext } from '../context/PortfolioDataContext';

// Portfolio content for components: { person, projects, …, derived, status, source }.
// `status` is 'loading' only on a first visit while /api/all is in flight
// (App shows a skeleton then); every other component always gets data.
export function usePortfolioData() {
  const context = useContext(PortfolioDataContext);
  if (!context) throw new Error('usePortfolioData must be used inside <PortfolioDataProvider>');
  return context;
}
