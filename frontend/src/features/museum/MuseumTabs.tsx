import { ModuleTabs, type ModuleTabItem } from '../../shared/components/ModuleTabs';

const MUSEUM_TABS: ModuleTabItem[] = [
  { to: '/museum/real', label: '真实场馆', index: '01' },
  { to: '/museum/virtual', label: '虚拟展馆', index: '02', badge: '用户策展' },
  { to: '/museum/film', label: '影视展馆', index: '03' },
  { to: '/museum/music', label: '音乐展馆', index: '04', badge: 'Coming Soon' },
];

export function MuseumTabs() {
  return <ModuleTabs items={MUSEUM_TABS} label="Museum Sections" ariaLabel="展馆分区" />;
}
