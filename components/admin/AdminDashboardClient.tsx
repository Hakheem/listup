"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Store,
  Users,
  LifeBuoy,
  Search,
  CheckCircle2,
  Clock,
  PauseCircle,
  Trash2,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  Sparkles,
  FolderKanban,
  Upload,
  Plus,
  Eye,
  EyeOff,
  Star,
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import type {
  AdminDashboardData,
  AdminBusinessItem,
  AdminUserItem,
  AdminTicketItem,
  AdminServiceRequestItem,
} from "@/app/actions/admin";
import {
  adminDeleteBusiness,
  adminToggleBusinessFeatured,
  adminUpdateBusinessStatus,
  adminUpdateServiceRequestStatus,
  adminUpdateTicketStatus,
  adminUpdateUserRole,
} from "@/app/actions/admin";
import {
  adminCreateCategory,
  adminDeleteCategory,
  adminUpdateCategory,
  type CategoryRecord,
} from "@/app/actions/categories";
import type { BusinessStatus } from "@/lib/data/types";
import type { UserRole } from "@/lib/generated/prisma/client";

type AdminTab = "overview" | "businesses" | "categories" | "users" | "support";

const STATUS_BADGE: Record<
  BusinessStatus,
  { label: string; className: string }
> = {
  published: {
    label: "Published",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  inactive: {
    label: "Paused",
    className: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

export default function AdminDashboardClient({
  initialData,
}: {
  initialData: AdminDashboardData;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [businesses, setBusinesses] = useState<AdminBusinessItem[]>(
    initialData.businesses
  );
  const [categories, setCategories] = useState<CategoryRecord[]>(
    initialData.categories
  );
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catImage, setCatImage] = useState("");
  const [catHidden, setCatHidden] = useState(false);
  const [catUploading, setCatUploading] = useState(false);
  const [catSaving, setCatSaving] = useState(false);
  const [users, setUsers] = useState<AdminUserItem[]>(initialData.users);
  const [tickets, setTickets] = useState<AdminTicketItem[]>(initialData.tickets);
  const [serviceRequests, setServiceRequests] = useState<
    AdminServiceRequestItem[]
  >(initialData.serviceRequests);

  const [bizFilter, setBizFilter] = useState<"all" | BusinessStatus>("all");
  const [bizQuery, setBizQuery] = useState("");
  const [userQuery, setUserQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  const stats = useMemo(
    () => ({
      totalBusinesses: businesses.length,
      publishedBusinesses: businesses.filter((b) => b.status === "published")
        .length,
      pendingBusinesses: businesses.filter((b) => b.status === "pending")
        .length,
      inactiveBusinesses: businesses.filter((b) => b.status === "inactive")
        .length,
      totalUsers: users.length,
      totalEnquiries: initialData.stats.totalEnquiries,
      openTickets: tickets.filter((t) => t.status !== "resolved").length,
    }),
    [businesses, users, tickets, initialData.stats.totalEnquiries]
  );

  const filteredBusinesses = useMemo(() => {
    const q = bizQuery.trim().toLowerCase();
    return businesses.filter((b) => {
      const matchesStatus = bizFilter === "all" || b.status === bizFilter;
      const matchesQuery =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.ownerName.toLowerCase().includes(q) ||
        b.ownerEmail.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [businesses, bizFilter, bizQuery]);

  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [users, userQuery]);

  const handleBusinessStatus = async (id: string, status: BusinessStatus) => {
    setBusinesses((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b))
    );
    try {
      await adminUpdateBusinessStatus(id, status);
      showToast(`Listing marked as ${status}`);
    } catch {
      showToast("Failed to update listing status");
    }
  };

  const handleToggleFeatured = async (id: string, current: boolean) => {
    const next = !current;
    setBusinesses((prev) =>
      prev.map((b) => (b.id === id ? { ...b, featured: next } : b))
    );
    try {
      await adminToggleBusinessFeatured(id, next);
      showToast(next ? "Marked as Featured" : "Removed from Featured");
    } catch {
      showToast("Failed to update featured status");
    }
  };

  const handleDeleteBusiness = async (id: string, name: string) => {
    setBusinesses((prev) => prev.filter((b) => b.id !== id));
    try {
      await adminDeleteBusiness(id);
      showToast(`Deleted "${name}"`);
    } catch {
      showToast("Failed to delete listing");
    }
  };

  const handleUserRole = async (userId: string, role: UserRole) => {
    const prevUsers = users;
    setUsers((curr) =>
      curr.map((u) => (u.id === userId ? { ...u, role } : u))
    );
    try {
      await adminUpdateUserRole(userId, role);
      showToast(`User role updated to ${role}`);
    } catch (err: unknown) {
      setUsers(prevUsers);
      showToast(err instanceof Error ? err.message : "Failed to update role");
    }
  };

  const handleTicketStatus = async (
    ticketId: string,
    status: "open" | "in_progress" | "resolved"
  ) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status } : t))
    );
    try {
      await adminUpdateTicketStatus(ticketId, status);
      showToast("Support ticket updated");
    } catch {
      showToast("Failed to update ticket");
    }
  };

  const handleServiceRequestStatus = async (
    requestId: string,
    status: "pending" | "in_progress" | "completed"
  ) => {
    setServiceRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status } : r))
    );
    try {
      await adminUpdateServiceRequestStatus(requestId, status);
      showToast("Service request updated");
    } catch {
      showToast("Failed to update service request");
    }
  };

  const handleLogout = async () => {
    await signOut();
    router.push("/login");
    router.refresh();
  };

  const handleCategoryImageUpload = async (file: File) => {
    setCatUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "categories");
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setCatImage(data.url);
      showToast(
        data.storage === "neon"
          ? "Image uploaded to Neon Object Storage"
          : "Image uploaded to local storage"
      );
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to upload image");
    } finally {
      setCatUploading(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) {
      showToast("Category name is required");
      return;
    }
    setCatSaving(true);
    try {
      const created = await adminCreateCategory({
        name: catName,
        slug: catSlug,
        description: catDesc,
        image: catImage,
        hidden: catHidden,
      });
      setCategories((prev) => [...prev, created]);
      setCatName("");
      setCatSlug("");
      setCatDesc("");
      setCatImage("");
      setCatHidden(false);
      showToast(`Category "${created.name}" created`);
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Failed to create category"
      );
    } finally {
      setCatSaving(false);
    }
  };

  const handleToggleCategoryHidden = async (cat: CategoryRecord) => {
    const nextHidden = !cat.hidden;
    setCategories((prev) =>
      prev.map((c) => (c.id === cat.id ? { ...c, hidden: nextHidden } : c))
    );
    try {
      await adminUpdateCategory(cat.id, { hidden: nextHidden });
      showToast(
        nextHidden ? `"${cat.name}" hidden` : `"${cat.name}" visible`
      );
    } catch {
      showToast("Failed to update category");
    }
  };

  const handleDeleteCategory = async (cat: CategoryRecord) => {
    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    try {
      await adminDeleteCategory(cat.id);
      showToast(`Deleted "${cat.name}"`);
    } catch {
      showToast("Failed to delete category");
    }
  };

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "businesses",
      label: "Businesses",
      icon: Store,
      badge: stats.pendingBusinesses || undefined,
    },
    {
      id: "categories",
      label: "Categories",
      icon: FolderKanban,
      badge: categories.length,
    },
    { id: "users", label: "Users", icon: Users, badge: stats.totalUsers },
    {
      id: "support",
      label: "Support & Requests",
      icon: LifeBuoy,
      badge: stats.openTickets || undefined,
    },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-[#e6ecf2]">
      <div className="flex h-16 items-center justify-between px-5 border-b border-[#e6ecf2]">
        <div className="flex items-center gap-2">
          <div className="relative h-7 w-10 shrink-0">
            <Image
              src="/images/biznamtaani-mark.png"
              alt="BiznaMtaani logo"
              fill
              sizes="40px"
              className="object-contain"
              priority
            />
          </div>
          <div>
            <span className="text-[17px] font-bold tracking-tight text-[#00449e] block leading-none">
              BiznaMtaani.
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Admin Portal
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between px-3 py-5">
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-[13.5px] transition-colors cursor-pointer ${
                  active
                    ? "bg-[#ebf4ff] font-semibold text-[#084b9a]"
                    : "font-medium text-[#475569] hover:bg-[#f4f7fb] hover:text-[#0f172a]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-[17px] w-[17px] ${
                      active ? "text-[#084b9a]" : "text-[#64748b]"
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === "number" && (
                  <span
                    className={`inline-flex h-5 min-w-[22px] items-center justify-center rounded-md px-1.5 text-[11px] font-semibold tabular-nums ${
                      active
                        ? "bg-white text-[#084b9a] border border-[#d9e7f5]"
                        : "bg-[#f4f6f9] text-[#64748b]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#e6ecf2] pt-4 space-y-3">
          <div className="px-3">
            <p className="text-[12.5px] font-semibold text-slate-900 truncate">
              {initialData.adminName}
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              {initialData.adminEmail}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f9fc] text-[#0f172a]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-[248px]">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-[260px] max-w-[85vw]">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-h-screen flex-col lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#e6ecf2] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <ShieldCheck className="h-4 w-4 text-[#00449e]" />
              <span className="font-semibold text-slate-900 capitalize">
                {activeTab === "support" ? "Support & Requests" : activeTab}
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11.5px] font-semibold text-[#00449e]">
            {stats.pendingBusinesses} pending review
          </span>
        </header>

        <main className="mx-auto w-full max-w-[1260px] flex-1 px-4 py-6 sm:px-6 lg:px-8 space-y-6">
          {activeTab === "overview" && (
            <>
              <div>
                <h1 className="text-[22px] font-semibold tracking-tight text-[#0f172a]">
                  Platform Overview
                </h1>
                <p className="mt-0.5 text-[13px] text-[#64748b]">
                  Monitor business listings, user accounts, and support tickets across BiznaMtaani.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-xl border border-[#e6ecf2] bg-white p-5">
                  <p className="text-[12.5px] font-medium text-[#475569]">
                    Total Listings
                  </p>
                  <p className="mt-2 text-[30px] font-bold tabular-nums text-[#0f172a]">
                    {stats.totalBusinesses}
                  </p>
                  <p className="mt-2 text-[12px] text-[#64748b]">
                    <span className="font-semibold text-emerald-700">
                      {stats.publishedBusinesses} published
                    </span>{" "}
                    · {stats.inactiveBusinesses} paused
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setBizFilter("pending");
                    setActiveTab("businesses");
                  }}
                  className="text-left rounded-xl border border-[#e6ecf2] bg-white p-5 hover:border-[#00449e]/40 transition-colors cursor-pointer"
                >
                  <p className="text-[12.5px] font-medium text-[#475569]">
                    Pending Approval
                  </p>
                  <p className="mt-2 text-[30px] font-bold tabular-nums text-amber-600">
                    {stats.pendingBusinesses}
                  </p>
                  <p className="mt-2 text-[12px] font-semibold text-[#00449e]">
                    Review queue →
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("users")}
                  className="text-left rounded-xl border border-[#e6ecf2] bg-white p-5 hover:border-[#00449e]/40 transition-colors cursor-pointer"
                >
                  <p className="text-[12.5px] font-medium text-[#475569]">
                    Registered Users
                  </p>
                  <p className="mt-2 text-[30px] font-bold tabular-nums text-[#0f172a]">
                    {stats.totalUsers}
                  </p>
                  <p className="mt-2 text-[12px] text-[#64748b]">
                    Across all roles
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("support")}
                  className="text-left rounded-xl border border-[#e6ecf2] bg-white p-5 hover:border-[#00449e]/40 transition-colors cursor-pointer"
                >
                  <p className="text-[12.5px] font-medium text-[#475569]">
                    Open Support Tickets
                  </p>
                  <p className="mt-2 text-[30px] font-bold tabular-nums text-[#0f172a]">
                    {stats.openTickets}
                  </p>
                  <p className="mt-2 text-[12px] text-[#64748b]">
                    {stats.totalEnquiries} customer enquiries total
                  </p>
                </button>
              </div>

              {/* Recent Pending Queue */}
              <div className="rounded-xl border border-[#e6ecf2] bg-white p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-[15.5px] font-semibold text-[#0f172a]">
                    Recent Listings Awaiting Review
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("businesses")}
                    className="text-[12.5px] font-semibold text-[#00449e] hover:underline cursor-pointer"
                  >
                    View all listings
                  </button>
                </div>

                {businesses.filter((b) => b.status === "pending").length ===
                0 ? (
                  <p className="text-[13px] text-[#64748b] py-4">
                    No listings are currently pending approval.
                  </p>
                ) : (
                  <div className="divide-y divide-[#f1f5f9]">
                    {businesses
                      .filter((b) => b.status === "pending")
                      .slice(0, 5)
                      .map((biz) => (
                        <div
                          key={biz.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3"
                        >
                          <div>
                            <p className="text-[13.5px] font-semibold text-[#0f172a]">
                              {biz.name}
                            </p>
                            <p className="text-[12px] text-[#64748b]">
                              {biz.category} · {biz.location} · Owner:{" "}
                              {biz.ownerName} ({biz.ownerEmail})
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                handleBusinessStatus(biz.id, "published")
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleBusinessStatus(biz.id, "inactive")
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-[12px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              <PauseCircle className="h-3.5 w-3.5" />
                              Pause
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === "businesses" && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-[20px] font-semibold text-[#0f172a]">
                    Business Listings ({businesses.length})
                  </h1>
                  <p className="text-[13px] text-[#64748b]">
                    Approve, pause, or remove listings submitted by business owners.
                  </p>
                </div>

                <div className="relative w-full sm:w-[280px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a3b8]" />
                  <input
                    type="text"
                    value={bizQuery}
                    onChange={(e) => setBizQuery(e.target.value)}
                    placeholder="Search listings or owners..."
                    className="h-9 w-full rounded-lg border border-[#e2e8f0] bg-white pl-9 pr-3 text-[13px] focus:border-[#00449e] focus:outline-none"
                  />
                </div>
              </div>

              <div className="inline-flex flex-wrap gap-1 rounded-lg border border-[#e6ecf2] bg-white p-1">
                {(["all", "pending", "published", "inactive"] as const).map(
                  (tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setBizFilter(tab)}
                      className={`rounded-md px-3 py-1.5 text-[12.5px] font-medium capitalize cursor-pointer ${
                        bizFilter === tab
                          ? "bg-[#00449e] text-white"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {tab}
                    </button>
                  )
                )}
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#e6ecf2] bg-white">
                <table className="w-full text-left text-[13px]">
                  <thead className="border-b border-[#e6ecf2] bg-[#f8fafc] text-[11.5px] font-semibold uppercase tracking-wider text-[#64748b]">
                    <tr>
                      <th className="px-4 py-3">Business</th>
                      <th className="px-4 py-3">Owner</th>
                      <th className="px-4 py-3">Location</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Stats</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f1f5f9]">
                    {filteredBusinesses.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-4 py-8 text-center text-[#64748b]"
                        >
                          No business listings match your filter.
                        </td>
                      </tr>
                    ) : (
                      filteredBusinesses.map((biz) => {
                        const badge = STATUS_BADGE[biz.status];
                        return (
                          <tr key={biz.id} className="hover:bg-[#f9fbfd]">
                            <td className="px-4 py-3">
                              <p className="font-semibold text-[#0f172a]">
                                {biz.name}
                              </p>
                              <p className="text-[11.5px] text-[#64748b]">
                                {biz.category}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-[#0f172a]">{biz.ownerName}</p>
                              <p className="text-[11.5px] text-[#64748b]">
                                {biz.ownerEmail}
                              </p>
                            </td>
                            <td className="px-4 py-3 text-[#475569]">
                              {biz.location}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                              >
                                {badge.label}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-[12px] text-[#475569] tabular-nums">
                              {biz.views} views · {biz.enquiriesCount} enq
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleToggleFeatured(biz.id, biz.featured)
                                  }
                                  title={
                                    biz.featured
                                      ? "Remove from Featured"
                                      : "Mark as Featured"
                                  }
                                  className={`rounded-md p-1.5 cursor-pointer ${
                                    biz.featured
                                      ? "bg-amber-100 text-amber-600 hover:bg-amber-200"
                                      : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                                  }`}
                                >
                                  <Star
                                    className={`h-4 w-4 ${
                                      biz.featured ? "fill-amber-500" : ""
                                    }`}
                                  />
                                </button>
                                {biz.status !== "published" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleBusinessStatus(biz.id, "published")
                                    }
                                    title="Approve & Publish"
                                    className="rounded-md bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                                  >
                                    <CheckCircle2 className="h-4 w-4" />
                                  </button>
                                )}
                                {biz.status !== "pending" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleBusinessStatus(biz.id, "pending")
                                    }
                                    title="Move to Pending"
                                    className="rounded-md bg-amber-50 p-1.5 text-amber-700 hover:bg-amber-100 cursor-pointer"
                                  >
                                    <Clock className="h-4 w-4" />
                                  </button>
                                )}
                                {biz.status !== "inactive" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleBusinessStatus(biz.id, "inactive")
                                    }
                                    title="Pause Listing"
                                    className="rounded-md bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200 cursor-pointer"
                                  >
                                    <PauseCircle className="h-4 w-4" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeleteBusiness(biz.id, biz.name)
                                  }
                                  title="Delete Listing"
                                  className="rounded-md bg-red-50 p-1.5 text-red-600 hover:bg-red-100 cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "categories" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-[20px] font-semibold text-[#0f172a]">
                  Categories ({categories.length})
                </h1>
                <p className="text-[13px] text-[#64748b]">
                  Add and manage directory categories. Category images are stored via Neon Object Storage.
                </p>
              </div>

              {/* Add Category Form */}
              <form
                onSubmit={handleCreateCategory}
                className="rounded-xl border border-[#e6ecf2] bg-white p-5 space-y-4"
              >
                <h2 className="text-[15px] font-semibold text-[#0f172a]">
                  Add New Category
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-slate-700">
                      Category Name *
                    </label>
                    <input
                      type="text"
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      placeholder="e.g. Health & Wellness"
                      className="h-9 w-full rounded-md border border-[#e2e8f0] px-3 text-[13px] focus:border-[#00449e] focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-slate-700">
                      Slug (optional — auto-generated if empty)
                    </label>
                    <input
                      type="text"
                      value={catSlug}
                      onChange={(e) => setCatSlug(e.target.value)}
                      placeholder="e.g. health-wellness"
                      className="h-9 w-full rounded-md border border-[#e2e8f0] px-3 text-[13px] focus:border-[#00449e] focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1 block text-[12px] font-semibold text-slate-700">
                      Description
                    </label>
                    <input
                      type="text"
                      value={catDesc}
                      onChange={(e) => setCatDesc(e.target.value)}
                      placeholder="Short description of businesses in this category..."
                      className="h-9 w-full rounded-md border border-[#e2e8f0] px-3 text-[13px] focus:border-[#00449e] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-slate-700">
                      Category Image (Upload to Neon Storage or paste URL)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={catImage}
                        onChange={(e) => setCatImage(e.target.value)}
                        placeholder="/images/categories/shopping.png"
                        className="h-9 flex-1 rounded-md border border-[#e2e8f0] px-3 text-[13px] focus:border-[#00449e] focus:outline-none"
                      />
                      <label className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#d6dfe8] bg-white px-3 text-[12px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{catUploading ? "Uploading..." : "Upload"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={catUploading}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) void handleCategoryImageUpload(file);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <div className="flex items-end justify-between gap-4">
                    <label className="flex items-center gap-2 text-[13px] text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={catHidden}
                        onChange={(e) => setCatHidden(e.target.checked)}
                        className="h-4 w-4 accent-[#00449e]"
                      />
                      <span>Hide from public directory</span>
                    </label>
                    <button
                      type="submit"
                      disabled={catSaving || catUploading}
                      className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#00449e] px-4 text-[13px] font-semibold text-white hover:bg-[#00357c] disabled:opacity-50 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>{catSaving ? "Saving..." : "Add Category"}</span>
                    </button>
                  </div>
                </div>
              </form>

              {/* Categories Table */}
              <div className="overflow-x-auto rounded-xl border border-[#e6ecf2] bg-white">
                <table className="w-full text-left text-[13px]">
                  <thead className="border-b border-[#e6ecf2] bg-[#f8fafc] text-[11.5px] font-semibold uppercase tracking-wider text-[#64748b]">
                    <tr>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Slug</th>
                      <th className="px-4 py-3">Description</th>
                      <th className="px-4 py-3">Listings</th>
                      <th className="px-4 py-3">Visibility</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f1f5f9]">
                    {categories.map((cat) => (
                      <tr key={cat.id} className="hover:bg-[#f9fbfd]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="relative h-9 w-12 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-100">
                              <Image
                                src={cat.image || "/images/categories/miscellaneous.png"}
                                alt={cat.name}
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            </div>
                            <span className="font-semibold text-[#0f172a]">
                              {cat.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-[12px] text-[#475569]">
                          {cat.slug}
                        </td>
                        <td className="px-4 py-3 max-w-[260px] truncate text-[#64748b]">
                          {cat.description}
                        </td>
                        <td className="px-4 py-3 tabular-nums text-[#475569]">
                          {cat.businessCount}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                              cat.hidden
                                ? "bg-slate-100 text-slate-600"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {cat.hidden ? "Hidden" : "Visible"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleCategoryHidden(cat)}
                              title={cat.hidden ? "Show category" : "Hide category"}
                              className="rounded-md bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200 cursor-pointer"
                            >
                              {cat.hidden ? (
                                <Eye className="h-4 w-4" />
                              ) : (
                                <EyeOff className="h-4 w-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat)}
                              title="Delete category"
                              className="rounded-md bg-red-50 p-1.5 text-red-600 hover:bg-red-100 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "users" && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-[20px] font-semibold text-[#0f172a]">
                    Users ({users.length})
                  </h1>
                  <p className="text-[13px] text-[#64748b]">
                    Manage user roles and view verification status.
                  </p>
                </div>

                <div className="relative w-full sm:w-[280px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a3b8]" />
                  <input
                    type="text"
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    placeholder="Search users by name or email..."
                    className="h-9 w-full rounded-lg border border-[#e2e8f0] bg-white pl-9 pr-3 text-[13px] focus:border-[#00449e] focus:outline-none"
                  />
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#e6ecf2] bg-white">
                <table className="w-full text-left text-[13px]">
                  <thead className="border-b border-[#e6ecf2] bg-[#f8fafc] text-[11.5px] font-semibold uppercase tracking-wider text-[#64748b]">
                    <tr>
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Verification</th>
                      <th className="px-4 py-3">Listings</th>
                      <th className="px-4 py-3">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f1f5f9]">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-[#f9fbfd]">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#0f172a]">
                            {u.name}
                          </p>
                          <p className="text-[11.5px] text-[#64748b]">
                            {u.email}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={u.role}
                            onChange={(e) =>
                              handleUserRole(u.id, e.target.value as UserRole)
                            }
                            aria-label={`Role for ${u.name}`}
                            className="h-8 rounded-md border border-[#d6dfe8] bg-white px-2 text-[12px] font-medium text-[#0f172a] focus:border-[#00449e] focus:outline-none"
                          >
                            <option value="user">user</option>
                            <option value="business_owner">business_owner</option>
                            <option value="admin">admin</option>
                            <option value="customer">customer</option>
                            <option value="professional">professional</option>
                            <option value="employer">employer</option>
                            <option value="job_seeker">job_seeker</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                u.otpVerified
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {u.otpVerified ? "OTP Verified" : "Unverified"}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                u.onboardingDone
                                  ? "bg-blue-50 text-blue-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {u.onboardingDone ? "Onboarded" : "Pending Onboarding"}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 tabular-nums text-[#475569]">
                          {u.businessCount}
                        </td>
                        <td className="px-4 py-3 text-[12px] text-[#64748b]">
                          {u.createdAt}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "support" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Support Tickets */}
              <div className="rounded-xl border border-[#e6ecf2] bg-white p-5 space-y-4">
                <h2 className="text-[16px] font-semibold text-[#0f172a]">
                  Support Tickets ({tickets.length})
                </h2>
                {tickets.length === 0 ? (
                  <p className="text-[13px] text-[#64748b]">
                    No support tickets submitted yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#f1f5f9]">
                    {tickets.map((t) => (
                      <div key={t.id} className="py-3.5 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[13.5px] font-semibold text-[#0f172a]">
                              {t.subject}
                            </p>
                            <p className="text-[11.5px] text-[#64748b]">
                              {t.userName} ({t.userEmail}) · {t.createdAt}
                            </p>
                          </div>
                          <select
                            value={t.status}
                            onChange={(e) =>
                              handleTicketStatus(
                                t.id,
                                e.target.value as
                                  | "open"
                                  | "in_progress"
                                  | "resolved"
                              )
                            }
                            aria-label={`Status for ticket ${t.subject}`}
                            className="h-7 rounded-md border border-[#d6dfe8] bg-white px-2 text-[11.5px] font-medium"
                          >
                            <option value="open">Open</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                          </select>
                        </div>
                        <p className="text-[12.5px] text-[#475569] leading-relaxed">
                          {t.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Growth Service Requests */}
              <div className="rounded-xl border border-[#e6ecf2] bg-white p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#00449e]" />
                  <h2 className="text-[16px] font-semibold text-[#0f172a]">
                    Growth Service Requests ({serviceRequests.length})
                  </h2>
                </div>
                {serviceRequests.length === 0 ? (
                  <p className="text-[13px] text-[#64748b]">
                    No growth service requests yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#f1f5f9]">
                    {serviceRequests.map((req) => (
                      <div key={req.id} className="py-3.5 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[13px] font-semibold text-[#0f172a]">
                              {req.userName} ({req.userEmail})
                            </p>
                            <p className="text-[11.5px] text-[#64748b]">
                              {req.createdAt}
                            </p>
                          </div>
                          <select
                            value={req.status}
                            onChange={(e) =>
                              handleServiceRequestStatus(
                                req.id,
                                e.target.value as
                                  | "pending"
                                  | "in_progress"
                                  | "completed"
                              )
                            }
                            aria-label={`Status for service request by ${req.userName}`}
                            className="h-7 rounded-md border border-[#d6dfe8] bg-white px-2 text-[11.5px] font-medium"
                          >
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                          </select>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {req.services.map((svc) => (
                            <span
                              key={svc}
                              className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-[#00449e]"
                            >
                              {svc}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#0f172a] px-4 py-2.5 text-[13px] font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
