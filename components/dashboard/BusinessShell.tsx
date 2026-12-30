'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { signOut } from '@/lib/auth-client';
import type { DashboardInitialData } from '@/app/actions/dashboard';
import {
  markAllNotificationsRead,
  submitServiceRequest,
} from '@/app/actions/dashboard';
import { toggleReadinessTaskAction } from '@/app/actions/business';
import type {
  ActivityItem,
  NavSection,
} from '@/lib/data/types';
import { computeReadiness } from '@/lib/data/data';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import {
  ActivityDrawer,
  LogoutModal,
  ReadinessDrawer,
  RequestServicesModal,
} from './Modals';

const SECTION_ROUTES: Record<NavSection, string> = {
  overview: '/business',
  businesses: '/business/businesses',
  enquiries: '/business/enquiries',
  billing: '/business/billing',
  help: '/business/help',
  settings: '/business/settings',
};

function getSectionFromPathname(pathname: string): NavSection {
  if (pathname.startsWith('/business/businesses')) return 'businesses';
  if (pathname.startsWith('/business/enquiries')) return 'enquiries';
  if (pathname.startsWith('/business/billing')) return 'billing';
  if (pathname.startsWith('/business/help')) return 'help';
  if (pathname.startsWith('/business/settings')) return 'settings';
  return 'overview';
}

interface BusinessWorkspaceContextValue {
  showToast: (msg: string) => void;
  openReadinessDrawer: () => void;
  openActivityDrawer: () => void;
  openServicesModal: () => void;
  addActivity: (activity: ActivityItem) => void;
  setGlobalQuery: (q: string) => void;
  globalQuery: string;
  setBreadcrumbSubLabel: (label: string | null) => void;
  setOnBackFromSubLabel: (fn: (() => void) | undefined) => void;
}

const BusinessWorkspaceContext = createContext<BusinessWorkspaceContextValue | null>(
  null
);

export function useBusinessWorkspace() {
  const ctx = useContext(BusinessWorkspaceContext);
  if (!ctx) {
    throw new Error('useBusinessWorkspace must be used inside BusinessShell');
  }
  return ctx;
}

export default function BusinessShell({
  initialData,
  children,
}: {
  initialData: DashboardInitialData;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [optimisticTasks, setOptimisticTasks] = useState<Record<string, boolean>>({});
  const [extraActivities, setExtraActivities] = useState<ActivityItem[]>([]);
  const [allNotifsRead, setAllNotifsRead] = useState(false);

  const [globalQuery, setGlobalQuery] = useState('');
  const [readinessOpen, setReadinessOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [activityDrawerOpen, setActivityDrawerOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [subLabelState, setSubLabelState] = useState<{
    path: string;
    label: string | null;
    onBack?: () => void;
  }>({ path: pathname, label: null });

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const businesses = useMemo(
    () =>
      initialData.businesses.map((biz) => ({
        ...biz,
        tasks: biz.tasks.map((t) =>
          t.id in optimisticTasks ? { ...t, completed: optimisticTasks[t.id] } : t
        ),
      })),
    [initialData.businesses, optimisticTasks]
  );

  const activities = useMemo(() => {
    const seen = new Set(initialData.activities.map((a) => a.id));
    const uniqueExtra = extraActivities.filter((a) => !seen.has(a.id));
    return [...uniqueExtra, ...initialData.activities];
  }, [extraActivities, initialData.activities]);

  const notifications = useMemo(
    () =>
      allNotifsRead
        ? initialData.notifications.map((n) => ({ ...n, read: true }))
        : initialData.notifications,
    [initialData.notifications, allNotifsRead]
  );

  const settings = initialData.settings;
  const activeSection = getSectionFromPathname(pathname);

  const unreadEnquiriesCount = useMemo(
    () => initialData.businessEnquiries.filter((e) => e.status === 'new').length,
    [initialData.businessEnquiries]
  );

  const avgReadiness = useMemo(() => {
    if (!businesses.length) return 0;
    const sum = businesses.reduce((acc, b) => acc + computeReadiness(b), 0);
    return Math.round(sum / businesses.length);
  }, [businesses]);

  const activeBusinessName = useMemo(() => {
    if (pathname === '/business/businesses/new') return 'Add New Listing';
    const match = pathname.match(/^\/business\/businesses\/([^/]+)/);
    if (match && match[1]) {
      const found = businesses.find((b) => b.id === match[1]);
      return found?.name || 'Business';
    }
    return null;
  }, [pathname, businesses]);

  const showToast = useCallback((msg: string) => setToast(msg), []);

  const addActivity = useCallback((activity: ActivityItem) => {
    setExtraActivities((prev) => [activity, ...prev]);
  }, []);

  const setBreadcrumbSubLabel = useCallback(
    (label: string | null) => {
      setSubLabelState((prev) => ({ ...prev, path: pathname, label }));
    },
    [pathname]
  );

  const setOnBackFromSubLabel = useCallback(
    (fn: (() => void) | undefined) => {
      setSubLabelState((prev) => ({ ...prev, path: pathname, onBack: fn }));
    },
    [pathname]
  );

  const handleSelectSection = (section: NavSection) => {
    router.push(SECTION_ROUTES[section]);
  };

  const handleMarkAllNotificationsRead = async () => {
    setAllNotifsRead(true);
    try {
      await markAllNotificationsRead();
    } catch {
      // Ignore transient error
    }
  };

  const handleToggleTask = async (businessId: string, taskId: string) => {
    const biz = businesses.find((b) => b.id === businessId);
    const task = biz?.tasks.find((t) => t.id === taskId);
    if (task) {
      setOptimisticTasks((prev) => ({ ...prev, [taskId]: !task.completed }));
    }
    try {
      await toggleReadinessTaskAction(businessId, taskId);
      router.refresh();
    } catch {
      showToast('Failed to update task');
    }
  };

  const handleRequestServices = async (services: string[]) => {
    try {
      const activity = await submitServiceRequest({ services });
      addActivity(activity);
      showToast('Service request received — we will be in touch shortly');
    } catch {
      showToast('Failed to submit service request');
    }
  };

  const contextValue = useMemo<BusinessWorkspaceContextValue>(
    () => ({
      showToast,
      openReadinessDrawer: () => setReadinessOpen(true),
      openActivityDrawer: () => setActivityDrawerOpen(true),
      openServicesModal: () => setServicesOpen(true),
      addActivity,
      globalQuery,
      setGlobalQuery,
      setBreadcrumbSubLabel,
      setOnBackFromSubLabel,
    }),
    [
      showToast,
      addActivity,
      globalQuery,
      setBreadcrumbSubLabel,
      setOnBackFromSubLabel,
    ]
  );

  const currentSubLabel =
    subLabelState.path === pathname ? subLabelState.label : null;
  const currentOnBack =
    subLabelState.path === pathname ? subLabelState.onBack : undefined;

  return (
    <BusinessWorkspaceContext.Provider value={contextValue}>
      <div className="min-h-screen bg-[#f7f9fc] text-[#0f172a]">
        <Sidebar
          activeSection={activeSection}
          onSelectSection={handleSelectSection}
          businessCount={businesses.length}
          unreadEnquiriesCount={unreadEnquiriesCount}
          onRequestServices={() => setServicesOpen(true)}
          onLogout={() => setLogoutModalOpen(true)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-h-screen flex-col lg:pl-[248px]">
          <TopBar
            activeSection={activeSection}
            globalQuery={globalQuery}
            onGlobalQueryChange={setGlobalQuery}
            businesses={businesses}
            enquiries={[]}
            notifications={notifications}
            onMarkAllRead={handleMarkAllNotificationsRead}
            onSelectBusiness={(id) => router.push(`/business/businesses/${id}`)}
            onSelectSection={handleSelectSection}
            onLogout={() => setLogoutModalOpen(true)}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            settings={settings}
            activeBusinessName={activeBusinessName}
            onBackToBusinesses={() => router.push('/business/businesses')}
            breadcrumbSubLabel={currentSubLabel}
            onBackFromSubLabel={currentOnBack}
          />

          <main className="mx-auto w-full max-w-[1260px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>

        <ReadinessDrawer
          open={readinessOpen}
          businesses={businesses}
          avgReadiness={avgReadiness}
          onClose={() => setReadinessOpen(false)}
          onToggleTask={handleToggleTask}
        />
        <RequestServicesModal
          open={servicesOpen}
          onClose={() => setServicesOpen(false)}
          onSubmit={handleRequestServices}
        />
        <ActivityDrawer
          open={activityDrawerOpen}
          activities={activities}
          onClose={() => setActivityDrawerOpen(false)}
        />
        <LogoutModal
          open={logoutModalOpen}
          onClose={() => setLogoutModalOpen(false)}
          onConfirm={async () => {
            setLogoutModalOpen(false);
            await signOut();
            router.push('/login');
            router.refresh();
          }}
        />

        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.18 }}
              role="status"
              className="fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-xl border border-[#d6e4f2] bg-[#0f172a] px-4 py-2.5 text-[13px] font-medium text-white shadow-lg"
            >
              <CheckCircle2 className="h-4 w-4 text-[#4ade80] shrink-0" />
              <span>{toast}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </BusinessWorkspaceContext.Provider>
  );
}
