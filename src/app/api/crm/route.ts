
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

    const leads = await prisma.lead.findMany({
      where: {
        userId: session.user.id,
      },
      include: {
        notes: true,
        followUps: true,
        activities: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const formattedLeads = leads.map((lead) => ({
      id: lead.id,
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      industry: lead.industry,
      country: lead.country,
      score: lead.score,
      status: lead.status,
      note: lead.notes[0]?.content ?? "",
      followUpDate: lead.followUps[0]?.date ?? "",
      activities: lead.activities,
      createdAt: lead.createdAt,
      updatedAt: lead.updatedAt,
    }));

    return NextResponse.json({
      success: true,
      leads: formattedLeads,
    });
  } catch (error) {
    console.error("CRM GET error:", error);

    return NextResponse.json(
      { error: "Failed to fetch CRM leads." },
      { status: 500 }
    );
  }
}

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

    const {
      name,
      email,
      phone,
      industry,
      country,
      score,
      status,
    } = body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof industry !== "string" ||
      !industry.trim() ||
      typeof country !== "string" ||
      !country.trim()
    ) {
      return NextResponse.json(
        { error: "Please provide all required lead fields." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingLead = await prisma.lead.findFirst({
      where: {
        userId: session.user.id,
        email: normalizedEmail,
      },
    });

    if (existingLead) {
      return NextResponse.json(
        { error: "A lead with this email already exists." },
        { status: 409 }
      );
    }

    if (
      score !== undefined &&
      (!Number.isInteger(score) || score < 0 || score > 100)
    ) {
      return NextResponse.json(
        { error: "Score must be an integer between 0 and 100." },
        { status: 400 }
      );
    }
    
    const leadScore = score ?? 50;

    const validStatuses = [
      "New",
      "Contacted",
      "Interested",
      "Converted",
      "Rejected",
    ];

    if (status !== undefined && !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid lead status." },
        { status: 400 }
      );
    }
    
    const leadStatus = status ?? "New";

    const lead = await prisma.lead.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        phone: typeof phone === "string" ? phone.trim() : "",
        industry: industry.trim(),
        country: country.trim(),
        score: leadScore,
        status: leadStatus,
        userId: session.user.id,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Lead created successfully.",
        lead,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("CRM POST error:", error);

    return NextResponse.json(
      { error: "Failed to create CRM lead." },
      { status: 500 }
    );
  }
}
