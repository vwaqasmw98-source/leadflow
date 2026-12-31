
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function getUniqueKey(lead: Record<string, unknown>) {
  const website =
    typeof lead.website === "string"
      ? lead.website.trim().toLowerCase()
      : "";

  if (website) {
    return website
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .replace(/\/+$/, "");
  }

  const name =
    typeof lead.name === "string"
      ? lead.name.trim().toLowerCase()
      : "";

  const location =
    typeof lead.location === "string"
      ? lead.location.trim().toLowerCase()
      : "";

  return `${name}|${location}`;
}

// GET: Fetch saved leads
export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in first." },
        { status: 401 }
      );
    }

    const savedLeads = await prisma.savedLead.findMany({
  where: {
    userId: session.user.id,
  },
  include: {
    crmLead: {
      select: {
        id: true,
        status: true,
      },
    },
  },
  orderBy: {
    createdAt: "desc",
  },
});

   const leads = savedLeads.map((savedLead) => ({
  ...(savedLead.data as Record<string, unknown>),
  id: savedLead.id,
  savedAt: savedLead.createdAt,
  inCrm: Boolean(savedLead.crmLead),
  crmLeadId: savedLead.crmLead?.id ?? null,
  crmStatus: savedLead.crmLead?.status ?? null,
}));

    return NextResponse.json({ leads });
  } catch (error) {
    console.error("My Leads GET error:", error);

    return NextResponse.json(
      { error: "Failed to fetch saved leads." },
      { status: 500 }
    );
  }
}

// POST: Save a lead
export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in first." },
        { status: 401 }
      );
    }

    let body;

try {
  body = await request.json();
} catch {
  return NextResponse.json(
    { error: "Invalid request body. Valid JSON is required." },
    { status: 400 }
  );
}

const lead = body?.lead;

    if (
      !lead ||
      typeof lead !== "object" ||
      Array.isArray(lead) ||
      typeof lead.name !== "string" ||
      !lead.name.trim()
    ) {
      return NextResponse.json(
        { error: "Valid lead data with a business name is required." },
        { status: 400 }
      );
    }

    const uniqueKey = getUniqueKey(lead);

    if (lead.website !== undefined && lead.website !== null) {
      if (typeof lead.website !== "string") {
        return NextResponse.json(
          { error: "Website must be a valid URL." },
          { status: 400 }
        );
      }
    
      const website = lead.website.trim();
    
      if (website !== "") {
        try {
          const parsedUrl = new URL(website);
    
          if (
            !["http:", "https:"].includes(parsedUrl.protocol) ||
            !parsedUrl.hostname.includes(".")
          ) {
            throw new Error("Invalid website URL");
          }
        } catch {
          return NextResponse.json(
            { error: "Invalid website URL. Use a valid HTTP or HTTPS URL." },
            { status: 400 }
          );
        }
      }
    }

    if (!uniqueKey || uniqueKey.startsWith("|")) {
      return NextResponse.json(
        { error: "Lead must have a valid website or business name." },
        { status: 400 }
      );
    }
    const existingLead = await prisma.savedLead.findUnique({
      where: {
        userId_uniqueKey: {
          userId: session.user.id,
          uniqueKey,
        },
      },
    });

    if (existingLead) {
      return NextResponse.json(
        { error: "This lead is already saved." },
        { status: 409 }
      );
    }

    let savedLead;

    try {
      savedLead = await prisma.savedLead.create({
        data: {
          data: {
            ...lead,
            sourceLeadId: lead.id ?? null,
          },
          uniqueKey,
          userId: session.user.id,
        },
      });
    } catch (error) {
      if (
        error instanceof Error &&
        "code" in error &&
        error.code === "P2002"
      ) {
        return NextResponse.json(
          { error: "This lead is already saved." },
          { status: 409 }
        );
      }
    
      throw error;
    }

    return NextResponse.json(
      {
        success: true,
        lead: {
          ...(savedLead.data as Record<string, unknown>),
          id: savedLead.id,
          savedAt: savedLead.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("My Leads POST error:", error);

    return NextResponse.json(
      { error: "Failed to save lead." },
      { status: 500 }
    );
  }
}

// DELETE: Delete saved leads
export async function DELETE(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in first." },
        { status: 401 }
      );
    }

    let body;

try {
  body = await request.json();
} catch {
  return NextResponse.json(
    { error: "Invalid request body. Valid JSON is required." },
    { status: 400 }
  );
}

const { ids } = body ?? {};

if (
  !Array.isArray(ids) ||
  ids.length === 0 ||
  ids.length > 100 ||
  !ids.every(
    (id: unknown) =>
      typeof id === "number" &&
      Number.isInteger(id) &&
      id > 0
  )
) {
  return NextResponse.json(
    { error: "Invalid saved lead IDs. Maximum 100 leads can be deleted at once." },
    { status: 400 }
  );
}

    const result = await prisma.savedLead.deleteMany({
      where: {
        id: {
          in: [...new Set(ids)],
        },
        userId: session.user.id,
      },
    });

    return NextResponse.json({
      success: true,
      deletedCount: result.count,
    });
  } catch (error) {
    console.error("My Leads DELETE error:", error);

    return NextResponse.json(
      { error: "Failed to delete saved leads." },
      { status: 500 }
    );
  }
}
