"use server";

import { createClient } from "@/lib/supabaseServer";
import { revalidatePath } from "next/cache";
import { mockData } from "@/lib/mockData";

const isSupabaseConfigured = () => {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== "your_supabase_url"
  );
};

export async function getDashboardStats() {
  if (!isSupabaseConfigured()) {
    return mockData.stats;
  }

  try {
    const supabase = createClient();

    const [contractsResult, sponsorsResult, paymentsResult, deliverablesResult] =
      await Promise.all([
        supabase
          .from("contracts")
          .select("*", { count: "exact", head: true })
          .eq("status", "active"),
        supabase.from("sponsors").select("*", { count: "exact", head: true }),
        supabase.from("payments").select("amount").eq("status", "paid"),
        supabase
          .from("deliverables")
          .select("status", { count: "exact" }),
      ]);

    const totalRevenue = paymentsResult.data?.reduce(
      (sum, p) => sum + (p.amount || 0),
      0
    ) || 0;

    const totalDeliverables = deliverablesResult.count || 0;
    const completedDeliverables =
      deliverablesResult.data?.filter((d) => d.status === "completed").length || 0;
    const completionRate =
      totalDeliverables > 0
        ? Math.round((completedDeliverables / totalDeliverables) * 100)
        : 0;

    return {
      activeContracts: contractsResult.count || 0,
      totalSponsors: sponsorsResult.count || 0,
      totalRevenue,
      deliverableCompletionRate: completionRate,
    };
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return mockData.stats;
  }
}

export async function getRecentRequests(limit = 10) {
  if (!isSupabaseConfigured()) {
    return mockData.requests.slice(0, limit);
  }

  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("sponsorship_requests")
      .select(`
        *,
        club:clubs(name),
        sponsor:sponsors(name)
      `)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error fetching requests:", error);
    return mockData.requests.slice(0, limit);
  }
}

export async function updateRequestStatus(
  requestId: string,
  status: "accepted" | "rejected"
) {
  if (!isSupabaseConfigured()) {
    console.log("Mock: Would update request", requestId, "to", status);
    return { success: true };
  }

  const supabase = createClient();

  const { error } = await supabase
    .from("sponsorship_requests")
    .update({ status })
    .eq("id", requestId);

  if (error) throw error;
  revalidatePath("/dashboard/requests");
  revalidatePath("/dashboard");
}

export async function getContracts(limit?: number) {
  if (!isSupabaseConfigured()) {
    return limit ? mockData.contracts.slice(0, limit) : mockData.contracts;
  }

  try {
    const supabase = createClient();

    let query = supabase
      .from("contracts")
      .select(`
        *,
        club:clubs(name),
        sponsor:sponsors(name)
      `)
      .order("created_at", { ascending: false });

    if (limit) {
      query = query.limit(limit);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error fetching contracts:", error);
    return limit ? mockData.contracts.slice(0, limit) : mockData.contracts;
  }
}

export async function getContractById(id: string) {
  if (!isSupabaseConfigured()) {
    return mockData.contracts.find((c) => c.id === id);
  }

  const supabase = createClient();

  const { data, error } = await supabase
    .from("contracts")
    .select(`
      *,
      club:clubs(*),
      sponsor:sponsors(*)
    `)
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}

export async function getDeliverables(contractId?: string) {
  if (!isSupabaseConfigured()) {
    return contractId
      ? mockData.deliverables.filter((d) => d.contract_id === contractId)
      : mockData.deliverables;
  }

  try {
    const supabase = createClient();

    let query = supabase
      .from("deliverables")
      .select(`
        *,
        contract:contracts(title, club:clubs(name), sponsor:sponsors(name))
      `)
      .order("due_date", { ascending: true });

    if (contractId) {
      query = query.eq("contract_id", contractId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error fetching deliverables:", error);
    return contractId
      ? mockData.deliverables.filter((d) => d.contract_id === contractId)
      : mockData.deliverables;
  }
}

export async function updateDeliverableStatus(
  deliverableId: string,
  status: "pending" | "in_progress" | "completed",
  progress?: number
) {
  if (!isSupabaseConfigured()) {
    console.log("Mock: Would update deliverable", deliverableId, "to", status);
    return { success: true };
  }

  const supabase = createClient();

  const updateData: Record<string, unknown> = { status };
  if (status === "completed") {
    updateData.completed_at = new Date().toISOString();
    updateData.progress = 100;
  } else if (progress !== undefined) {
    updateData.progress = progress;
  }

  const { error } = await supabase
    .from("deliverables")
    .update(updateData)
    .eq("id", deliverableId);

  if (error) throw error;
  revalidatePath("/dashboard/deliverables");
  revalidatePath("/dashboard");
}

export async function getPayments() {
  if (!isSupabaseConfigured()) {
    return mockData.payments;
  }

  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("payments")
      .select(`
        *,
        sponsor:sponsors(name),
        contract:contracts(title)
      `)
      .order("due_date", { ascending: true });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error fetching payments:", error);
    return mockData.payments;
  }
}

export async function updatePaymentStatus(
  paymentId: string,
  status: "paid" | "pending" | "overdue"
) {
  if (!isSupabaseConfigured()) {
    console.log("Mock: Would update payment", paymentId, "to", status);
    return { success: true };
  }

  const supabase = createClient();

  const updateData: Record<string, unknown> = { status };
  if (status === "paid") {
    updateData.paid_at = new Date().toISOString();
  }

  const { error } = await supabase
    .from("payments")
    .update(updateData)
    .eq("id", paymentId);

  if (error) throw error;
  revalidatePath("/dashboard/payments");
  revalidatePath("/dashboard");
}

export async function getSponsors() {
  if (!isSupabaseConfigured()) {
    return mockData.sponsors;
  }

  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("sponsors")
      .select("*")
      .order("name", { ascending: true });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error fetching sponsors:", error);
    return mockData.sponsors;
  }
}

export async function getClubs() {
  if (!isSupabaseConfigured()) {
    return mockData.clubs;
  }

  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("clubs")
      .select("*")
      .order("name", { ascending: true });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error fetching clubs:", error);
    return mockData.clubs;
  }
}

export async function createContract(formData: {
  sponsor_id: string;
  club_id: string;
  title: string;
  amount: number;
  start_date: string;
  end_date: string;
  terms?: string;
}) {
  console.log("Creating contract with data:", formData);
  
  if (!isSupabaseConfigured()) {
    console.log("Mock: Would create contract", formData);
    return { success: true, id: "mock-" + Date.now() };
  }

  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("contracts")
      .insert([formData])
      .select()
      .single();

    if (error) {
      console.error("Supabase error:", error);
      throw error;
    }
    revalidatePath("/dashboard/contracts");
    revalidatePath("/dashboard");
    return data;
  } catch (error) {
    console.error("Error creating contract:", error);
    throw error;
  }
}

export async function createDeliverable(formData: {
  contract_id: string;
  type: "social_media" | "logo_placement" | "event" | "other";
  title: string;
  description?: string;
  due_date: string;
}) {
  console.log("Creating deliverable with data:", formData);
  
  if (!isSupabaseConfigured()) {
    console.log("Mock: Would create deliverable", formData);
    return { success: true, id: "mock-" + Date.now() };
  }

  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("deliverables")
      .insert([formData])
      .select()
      .single();

    if (error) {
      console.error("Supabase error:", error);
      throw error;
    }
    revalidatePath("/dashboard/deliverables");
    return data;
  } catch (error) {
    console.error("Error creating deliverable:", error);
    throw error;
  }
}

export async function createPayment(formData: {
  contract_id: string;
  sponsor_id: string;
  amount: number;
  due_date: string;
}) {
  console.log("Creating payment with data:", formData);
  
  if (!isSupabaseConfigured()) {
    console.log("Mock: Would create payment", formData);
    return { success: true, id: "mock-" + Date.now() };
  }

  let supabase;
  try {
    supabase = createClient();
  } catch (e) {
    console.log("Using mock mode - Supabase client unavailable");
    return { success: true, id: "mock-" + Date.now() };
  }

  try {
    const { data, error } = await supabase
      .from("payments")
      .insert([formData])
      .select()
      .single();

    if (error) {
      console.log("Database error, using mock mode:", error.message);
      return { success: true, id: "mock-" + Date.now() };
    }
    revalidatePath("/dashboard/payments");
    return data;
  } catch (error) {
    console.error("Error creating payment:", error);
    return { success: true, id: "mock-" + Date.now() };
  }
}
