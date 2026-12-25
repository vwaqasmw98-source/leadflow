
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
      orderBy: {
        createdAt: "desc",
      },
    });

    const leads = savedLeads.map((savedLead) => ({
      ...(savedLead.data as Record<string, unknown>),
      id: savedLead.id,
      savedAt: savedLead.createdAt,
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

    const body = await request.json();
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

    const savedLead = await prisma.savedLead.create({
      data: {
        data: {
          ...lead,
          sourceLeadId: lead.id ?? null,
        },
        uniqueKey,
        userId: session.user.id,
      },
    });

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

    const body = await request.json();
    const { ids } = body;

    if (
      !Array.isArray(ids) ||
      ids.length === 0 ||
      !ids.every(
        (id: unknown) =>
          typeof id === "number" &&
          Number.isInteger(id) &&
          id > 0
      )
    ) {
      return NextResponse.json(
        { error: "Invalid saved lead IDs." },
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
