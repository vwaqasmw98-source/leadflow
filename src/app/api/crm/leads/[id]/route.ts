
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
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

    const { id } = await params;
    const leadId = Number(id);

    if (!Number.isInteger(leadId) || leadId <= 0) {
      return NextResponse.json(
        { error: "Invalid lead ID." },
        { status: 400 }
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


if (!body || typeof body !== "object" || Array.isArray(body)) {
  return NextResponse.json(
    { error: "Invalid request body." },
    { status: 400 }
  );
}

    const existingLead = await prisma.lead.findFirst({
      where: {
        id: leadId,
        userId: session.user.id,
      },
    });

    if (!existingLead) {
      return NextResponse.json(
        { error: "Lead not found." },
        { status: 404 }
      );
    }
    const validStatuses = [
      "New",
      "Contacted",
      "Interested",
      "Converted",
      "Rejected",
    ];

    const allowedFields = [
      "name",
      "email",
      "phone",
      "industry",
      "country",
      "score",
      "status",
      "note",
      "followUpDate",
    ] as const;

    const data: Record<string, string | number | null> = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        const value = body[field];
    
        if (
          field === "status" &&
          (typeof value !== "string" || !validStatuses.includes(value))
        ) {
          return NextResponse.json(
            { error: "Invalid CRM lead status." },
            { status: 400 }
          );
        }
    
        if (
          field === "score" &&
          (typeof value !== "number" ||
            !Number.isInteger(value) ||
            value < 0 ||
            value > 100)
        ) {
          return NextResponse.json(
            { error: "Score must be an integer between 0 and 100." },
            { status: 400 }
          );
        }
    
        if (
          field === "followUpDate" &&
          value !== null &&
          typeof value !== "string"
        ) {
          return NextResponse.json(
            { error: "Invalid follow-up date." },
            { status: 400 }
          );
        }
    
        if (
          field !== "score" &&
          field !== "followUpDate" &&
          typeof value !== "string"
        ) {
          return NextResponse.json(
            { error: `Invalid value for ${field}.` },
            { status: 400 }
          );
        }
    
        data[field] =
          typeof value === "string" &&
          ["name", "email", "phone", "industry", "country"].includes(field)
            ? value.trim()
            : value;
    
        if (field === "email" && typeof value === "string") {
          data.email = value.trim().toLowerCase();
        }
      }
    }

    if (typeof data.email === "string") {
      const duplicateEmail = await prisma.lead.findFirst({
        where: {
          userId: session.user.id,
          email: data.email,
          NOT: {
            id: leadId,
          },
        },
      });
    
      if (duplicateEmail) {
        return NextResponse.json(
          { error: "A lead with this email already exists." },
          { status: 409 }
        );
      }
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: "No valid fields provided." },
        { status: 400 }
      );
    }

    const lead = await prisma.lead.update({
      where: {
        id: leadId,
        userId: session.user.id,
      },
      data,
    });

    return NextResponse.json({ lead });
  } catch (error) {
    console.error("CRM lead PATCH error:", error);

    return NextResponse.json(
      { error: "Failed to update CRM lead." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: RouteContext
) {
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

    const { id } = await params;
    const leadId = Number(id);

    if (!Number.isInteger(leadId) || leadId <= 0) {
      return NextResponse.json(
        { error: "Invalid lead ID." },
        { status: 400 }
      );
    }

    const result = await prisma.lead.deleteMany({
      where: {
        id: leadId,
        userId: session.user.id,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Lead not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("CRM lead DELETE error:", error);

    return NextResponse.json(
      { error: "Failed to delete CRM lead." },
      { status: 500 }
    );
  }
}
