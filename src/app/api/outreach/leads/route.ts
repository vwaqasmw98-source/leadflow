
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

function getString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in first." },
        { status: 401 }
      );
    }

    const [savedLeads, crmLeads] = await Promise.all([
      prisma.savedLead.findMany({
        where: {
          userId: session.user.id,
        },
        orderBy: {
          id: "desc",
        },
      }),

      prisma.lead.findMany({
        where: {
          userId: session.user.id,
        },
        orderBy: {
          id: "desc",
        },
      }),
    ]);

    const formattedSavedLeads = savedLeads.flatMap((lead) => {
      const data = lead.data;

      if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data)
      ) {
        return [];
      }

      const record = data as Record<string, unknown>;

      const name =
        getString(record.name) ||
        getString(record.businessName) ||
        getString(record.companyName);

      const email = getString(record.email).toLowerCase();

      if (!name || !isValidEmail(email)) {
        return [];
      }

      return [
        {
          id: lead.id,
          name,
          email,
          companyName:
            getString(record.companyName) ||
            getString(record.businessName) ||
            name,
          industry: getString(record.industry),
          country: getString(record.country),
          status: getString(record.status) || "New",
          source: "My Leads",
        },
      ];
    });

    const formattedCrmLeads = crmLeads.flatMap((lead) => {
      const email = lead.email.trim().toLowerCase();

      if (!lead.name.trim() || !isValidEmail(email)) {
        return [];
      }

      return [
        {
          id: lead.id,
          name: lead.name,
          email,
          companyName: lead.name,
          industry: lead.industry,
          country: lead.country,
          status: lead.status,
          source: "CRM",
        },
      ];
    });

    return NextResponse.json({
      savedLeads: formattedSavedLeads,
      crmLeads: formattedCrmLeads,
      total:
        formattedSavedLeads.length +
        formattedCrmLeads.length,
    });
  } catch (error) {
    console.error("Outreach leads GET error:", error);

    return NextResponse.json(
      { error: "Failed to fetch leads for outreach." },
      { status: 500 }
    );
  }
}
