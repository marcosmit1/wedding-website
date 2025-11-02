"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClientComponentClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Edit2, Download, LogOut } from "lucide-react";

// Mark this page as dynamic to prevent pre-rendering
export const dynamic = "force-dynamic";

interface Guest {
  id: string;
  full_name: string;
  email: string;
  attending: boolean | null;
  dietary_requirements: string | null;
  message: string | null;
  created_at: string;
  responded_at: string | null;
}

type FilterType = "all" | "attending" | "declined" | "pending";

export default function AdminPage() {
  const router = useRouter();
  const supabase = createClientComponentClient();
  const [guests, setGuests] = useState<Guest[]>([]);
  const [filteredGuests, setFilteredGuests] = useState<Guest[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      fetchGuests();
    }
  }, [user]);

  useEffect(() => {
    applyFilters();
  }, [guests, filter, searchQuery]);

  async function checkAuth() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.push("/admin/login");
      return;
    }

    setUser(session.user);
  }

  async function fetchGuests() {
    try {
      const { data, error } = await supabase
        .from("guests")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setGuests(data || []);
    } catch (error) {
      console.error("Error fetching guests:", error);
    } finally {
      setIsLoading(false);
    }
  }

  function applyFilters() {
    let filtered = [...guests];

    // Apply search
    if (searchQuery) {
      filtered = filtered.filter(
        (guest) =>
          guest.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          guest.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply attendance filter
    if (filter === "attending") {
      filtered = filtered.filter((guest) => guest.attending === true);
    } else if (filter === "declined") {
      filtered = filtered.filter((guest) => guest.attending === false);
    } else if (filter === "pending") {
      filtered = filtered.filter((guest) => guest.attending === null);
    }

    setFilteredGuests(filtered);
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this guest?")) return;

    try {
      const { error } = await supabase.from("guests").delete().eq("id", id);
      if (error) throw error;
      setGuests(guests.filter((g) => g.id !== id));
    } catch (error) {
      console.error("Error deleting guest:", error);
      alert("Failed to delete guest");
    }
  }

  function exportToCSV() {
    const headers = [
      "Name",
      "Email",
      "Attending",
      "Dietary Requirements",
      "Message",
      "Date Submitted",
    ];
    const rows = filteredGuests.map((guest) => [
      guest.full_name,
      guest.email,
      guest.attending === true ? "Yes" : guest.attending === false ? "No" : "Pending",
      guest.dietary_requirements || "",
      guest.message || "",
      new Date(guest.created_at).toLocaleDateString(),
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `guests-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/admin/login");
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted">Loading...</p>
      </div>
    );
  }

  const stats = {
    total: guests.length,
    attending: guests.filter((g) => g.attending === true).length,
    declined: guests.filter((g) => g.attending === false).length,
    pending: guests.filter((g) => g.attending === null).length,
  };

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="font-serif text-3xl font-light text-foreground md:text-4xl">
              Guest List
            </h1>
            <p className="mt-1 text-sm text-muted">Manage your wedding guests</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={exportToCSV}>
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-lg border border-border bg-white p-4">
            <p className="text-sm text-muted">Total</p>
            <p className="text-2xl font-semibold text-foreground">{stats.total}</p>
          </div>
          <div className="rounded-lg border border-border bg-white p-4">
            <p className="text-sm text-muted">Attending</p>
            <p className="text-2xl font-semibold text-green-600">{stats.attending}</p>
          </div>
          <div className="rounded-lg border border-border bg-white p-4">
            <p className="text-sm text-muted">Declined</p>
            <p className="text-2xl font-semibold text-red-600">{stats.declined}</p>
          </div>
          <div className="rounded-lg border border-border bg-white p-4">
            <p className="text-sm text-muted">Pending</p>
            <p className="text-2xl font-semibold text-muted">{stats.pending}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {(["all", "attending", "declined", "pending"] as FilterType[]).map((f) => (
              <Button
                key={f}
                variant={filter === f ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Button>
            ))}
          </div>
          <Input
            type="search"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full md:w-64"
          />
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg border border-border bg-white">
          <table className="w-full">
            <thead className="border-b border-border bg-accent">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-foreground">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-foreground">
                  Email
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-foreground">
                  Attendance
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-foreground">
                  Dietary
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-foreground">
                  Message
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-foreground">
                  Date
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-foreground">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredGuests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-muted">
                    No guests found
                  </td>
                </tr>
              ) : (
                filteredGuests.map((guest) => (
                  <tr
                    key={guest.id}
                    className="border-b border-border transition-colors hover:bg-accent"
                  >
                    <td className="px-4 py-3 text-sm text-foreground">
                      {guest.full_name}
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground">{guest.email}</td>
                    <td className="px-4 py-3 text-sm">
                      {guest.attending === true ? (
                        <span className="text-green-600">Yes</span>
                      ) : guest.attending === false ? (
                        <span className="text-red-600">No</span>
                      ) : (
                        <span className="text-muted">Pending</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground">
                      {guest.dietary_requirements || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground">
                      {guest.message ? (
                        <span className="max-w-xs truncate">{guest.message}</span>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted">
                      {new Date(guest.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDelete(guest.id)}
                          className="rounded p-1 text-red-600 transition-colors hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

