
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

function isValidIdArray(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.every(
      (id) =>
        typeof id === "number" &&
        Number.isInteger(id) &&
        id > 0
    )
  );
}

function getString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// GET: Fetch user's campaigns
export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in first." },
        { status: 401 }
      );
    }

    const campaigns = await prisma.campaign.findMany({
      where: {
        userId: session.user.id,
      },
      include: {
        _count: {
          select: {
            recipients: true,
          },
        },
        recipients: {
          orderBy: {
            createdAt: "desc",
          },
          include: {
            lead: {
              select: {
                name: true,
                email: true,
                industry: true,
                country: true,
                status: true,
              },
            },
            savedLead: {
              select: {
                data: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ campaigns });
  } catch (error) {
    console.error("Campaigns GET error:", error);

    return NextResponse.json(
      { error: "Failed to fetch campaigns." },
      { status: 500 }
    );
  }
}

// POST: Create campaign with selected leads
export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in first." },
        { status: 401 }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body. Valid JSON is required." },
        { status: 400 }
      );
    }

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        { error: "Invalid campaign data." },
        { status: 400 }
      );
    }

    const payload = body as Record<string, unknown>;

    const name = getString(payload.name);
    const subject = getString(payload.subject);
    const message = getString(payload.message);

    if (!name || !subject || !message) {
      return NextResponse.json(
        {
          error: "Campaign name, email subject and message are required.",
        },
        { status: 400 }
      );
    }

    if (
      name.length > 150 ||
      subject.length > 250 ||
      message.length > 20000
    ) {
      return NextResponse.json(
        { error: "Campaign details exceed the allowed length." },
        { status: 400 }
      );
    }

    const savedLeadIds =
      payload.savedLeadIds === undefined
        ? []
        : payload.savedLeadIds;

    const crmLeadIds =
      payload.crmLeadIds === undefined
        ? []
        : payload.crmLeadIds;

    if (
      !isValidIdArray(savedLeadIds) ||
      !isValidIdArray(crmLeadIds)
    ) {
      return NextResponse.json(
        { error: "Invalid selected lead IDs." },
        { status: 400 }
      );
    }

    const uniqueSavedLeadIds = [...new Set(savedLeadIds)];
    const uniqueCrmLeadIds = [...new Set(crmLeadIds)];

    if (
      uniqueSavedLeadIds.length === 0 &&
      uniqueCrmLeadIds.length === 0
    ) {
      return NextResponse.json(
        { error: "Please select at least one lead for this campaign." },
        { status: 400 }
      );
    }

    // Fetch only leads belonging to the logged-in user.
    const [savedLeads, crmLeads] = await Promise.all([
      prisma.savedLead.findMany({
        where: {
          id: { in: uniqueSavedLeadIds },
          userId: session.user.id,
        },
      }),

      prisma.lead.findMany({
        where: {
          id: { in: uniqueCrmLeadIds },
          userId: session.user.id,
        },
      }),
    ]);

    // Prevent access to other users' leads.
    if (
      savedLeads.length !== uniqueSavedLeadIds.length ||
      crmLeads.length !== uniqueCrmLeadIds.length
    ) {
      return NextResponse.json(
        { error: "One or more selected leads were not found." },
        { status: 404 }
      );
    }

    type RecipientData = {
      name: string;
      email: string;
      companyName?: string;
      source: string;
      leadId?: number;
      savedLeadId?: number;
    };

    const recipients = new Map<string, RecipientData>();

    // Add CRM leads first.
    for (const lead of crmLeads) {
      const email = lead.email.trim().toLowerCase();

      if (!isValidEmail(email)) {
        continue;
      }

      recipients.set(email, {
        name: lead.name,
        email,
        companyName: lead.name,
        source: "CRM",
        leadId: lead.id,
      });
    }

    // Add saved leads, avoiding duplicate email addresses.
    for (const savedLead of savedLeads) {
      const data = savedLead.data as Record<string, unknown>;

      const name = getString(data.name);
      const email = getString(data.email).toLowerCase();

      if (!name || !isValidEmail(email)) {
        continue;
      }

      if (recipients.has(email)) {
        continue;
      }

      const companyName =
        getString(data.companyName) ||
        getString(data.businessName) ||
        name;

      recipients.set(email, {
        name,
        email,
        companyName,
        source: "My Leads",
        savedLeadId: savedLead.id,
      });
    }

    const recipientData = Array.from(recipients.values());

    if (recipientData.length === 0) {
      return NextResponse.json(
        {
          error: "No selected leads have a valid email address.",
        },
        { status: 400 }
      );
    }

    // Create campaign and recipients together.
    const campaign = await prisma.campaign.create({
      data: {
        name,
        subject,
        message,
        status: "Draft",
        userId: session.user.id,

        recipients: {
          create: recipientData,
        },
      },
      include: {
        _count: {
          select: {
            recipients: true,
          },
        },
        recipients: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        campaign,
        recipientCount: recipientData.length,
        skippedCount:
          savedLeads.length +
          crmLeads.length -
          recipientData.length,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Campaigns POST error:", error);

    return NextResponse.json(
      { error: "Failed to create campaign." },
      { status: 500 }
    );
  }
}
