import { useDataProtection } from '../components/DataProtection';
import { BarChart3, FileText, LayoutDashboard, Package, Receipt, Settings, Users } from 'lucide-react';
import { t } from '../lib/i18n';
import { useAppStore } from '../store/useAppStore';
import { CustomersPage } from './CustomersPage';
import { DashboardPage } from './DashboardPage';
import { ExpensesPage } from './ExpensesPage';
import { InvoicesPage } from './InvoicesPage';
import { ProductsPage } from './ProductsPage';
import { ReportsPage } from './ReportsPage';
import { SettingsPage } from './SettingsPage';

interface Props {
  tab: string;
  onNavigate: (tab: string) => void;
}

export function AppShell({ tab, onNavigate }: Props) {
  const protect = useDataProtection();
  const { lang, isDemoData, clearAllData } = useAppStore();

  const items = [
    { id: 'dashboard', label: t(lang, 'navDashboard'), icon: LayoutDashboard },
    { id: 'products', label: t(lang, 'navProducts'), icon: Package },
    { id: 'customers', label: t(lang, 'navCustomers'), icon: Users },
    { id: 'invoices', label: t(lang, 'navInvoices'), icon: FileText },
    { id: 'expenses', label: t(lang, 'navExpenses'), icon: Receipt },
    { id: 'reports', label: t(lang, 'navReports'), icon: BarChart3 },
    { id: 'settings', label: t(lang, 'navSettings'), icon: Settings },
  ];

  return (
    <div className="app-layout">
      <nav className="sidebar no-print" aria-label={lang === 'fa' ? 'بخش‌های برنامه' : 'App sections'}>
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`nav-item ${tab === item.id ? 'active' : ''}`}
              aria-current={tab === item.id ? 'page' : undefined}
              onClick={() => onNavigate(item.id)}
            >
              <Icon size={17} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <main className="app-main">
        {isDemoData && (
          <div className="demo-bar no-print">
            <span>{t(lang, 'demoBanner')}</span>
            <button className="btn sm" onClick={() => protect('clear', clearAllData)}>{t(lang, 'clearData')}</button>
          </div>
        )}
        {tab === 'dashboard' && <DashboardPage onNavigate={onNavigate} />}
        {tab === 'products' && <ProductsPage />}
        {tab === 'customers' && <CustomersPage />}
        {tab === 'invoices' && <InvoicesPage />}
        {tab === 'expenses' && <ExpensesPage />}
        {tab === 'reports' && <ReportsPage />}
        {tab === 'settings' && <SettingsPage />}
      </main>
    </div>
  );
}
