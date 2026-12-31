
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const validStatuses = [
  "New",
  "Contacted",
  "Interested",
  "Converted",
  "Rejected",
];

async function getSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

// GET: Fetch CRM leads
export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in first." },
        { status: 401 }
      );
    }

    const leads = await prisma.lead.findMany({
      where: { userId: session.user.id },
      include: {
        activities: {
          orderBy: { createdAt: "desc" },
        },
        notes: {
          where: { userId: session.user.id },
        },
        followUps: {
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ leads });
  } catch (error) {
    console.error("CRM leads GET error:", error);

    return NextResponse.json(
      { error: "Failed to fetch CRM leads." },
      { status: 500 }
    );
  }
}

// POST: Create a CRM lead
export async function POST(request: Request) {
  try {
    const session = await getSession();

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

    // Add an existing saved lead to CRM
    if (body?.savedLeadId !== undefined) {
      const savedLeadId = Number(body.savedLeadId);

      if (!Number.isInteger(savedLeadId) || savedLeadId <= 0) {
        return NextResponse.json(
          { error: "Invalid saved lead ID." },
          { status: 400 }
        );
      }

      const savedLead = await prisma.savedLead.findFirst({
        where: {
          id: savedLeadId,
          userId: session.user.id,
        },
      });

      if (!savedLead) {
        return NextResponse.json(
          { error: "Saved lead not found." },
          { status: 404 }
        );
      }

      const savedData = savedLead.data as Record<string, unknown>;

      const name =
        typeof savedData.name === "string"
          ? savedData.name.trim()
          : "";

      const email =
        typeof savedData.email === "string"
          ? savedData.email.trim().toLowerCase()
          : "";

      const phone =
        typeof savedData.phone === "string"
          ? savedData.phone.trim()
          : "";

      const industry =
        typeof savedData.industry === "string"
          ? savedData.industry.trim()
          : "";

      const country =
        typeof savedData.country === "string"
          ? savedData.country.trim()
          : "";

          const missingFields = [];

          if (!name) missingFields.push("name");
          if (!industry) missingFields.push("industry");
          if (!country) missingFields.push("country");
          
          if (missingFields.length > 0) {
            return NextResponse.json(
              {
                error: `Missing required fields: ${missingFields.join(", ")}`,
                missingFields,
              },
              { status: 400 }
            );
          }

      const alreadyLinked = await prisma.lead.findUnique({
        where: { savedLeadId },
      });

      if (alreadyLinked) {
        return NextResponse.json(
          { error: "This lead is already in CRM." },
          { status: 409 }
        );
      }

      if (email) {
        const duplicateEmail = await prisma.lead.findFirst({
          where: {
            userId: session.user.id,
            email,
          },
        });
      
        if (duplicateEmail) {
          return NextResponse.json(
            { error: "A lead with this email already exists in CRM." },
            { status: 409 }
          );
        }
      }

      const score =
        typeof savedData.score === "number" &&
        Number.isInteger(savedData.score)
          ? Math.min(100, Math.max(0, savedData.score))
          : 50;

          let newLead;

          try {
            newLead = await prisma.lead.create({
              data: {
                name,
                email,
                phone,
                industry,
                country,
                score,
                status: "New",
                userId: session.user.id,
                savedLeadId,
              },
            });
          } catch (error) {
            if (
              error instanceof Error &&
              "code" in error &&
              error.code === "P2002"
            ) {
              return NextResponse.json(
                { error: "This lead is already in CRM." },
                { status: 409 }
              );
            }
          
            throw error;
          }

      

      return NextResponse.json(
        { success: true, lead: newLead },
        { status: 201 }
      );
    }

    const lead = body?.lead ?? body;

    if (
      !lead ||
      typeof lead !== "object" ||
      Array.isArray(lead)
    ) {
      return NextResponse.json(
        { error: "Invalid lead data." },
        { status: 400 }
      );
    }

    const name =
      typeof lead.name === "string" ? lead.name.trim() : "";
    const email =
      typeof lead.email === "string"
        ? lead.email.trim().toLowerCase()
        : "";
    const phone =
      typeof lead.phone === "string" ? lead.phone.trim() : "";
    const industry =
      typeof lead.industry === "string"
        ? lead.industry.trim()
        : "";
    const country =
      typeof lead.country === "string"
        ? lead.country.trim()
        : "";

    if (!name || !email || !industry || !country) {
      return NextResponse.json(
        {
          error:
            "Business name, email, industry and country are required.",
        },
        { status: 400 }
      );
    }

    const existingLead = await prisma.lead.findFirst({
      where: {
        userId: session.user.id,
        email,
      },
    });

    if (existingLead) {
      return NextResponse.json(
        { error: "A lead with this email already exists in CRM." },
        { status: 409 }
      );
    }

    const score =
      typeof lead.score === "number" &&
      Number.isInteger(lead.score)
        ? Math.min(100, Math.max(0, lead.score))
        : 50;

    const status =
      typeof lead.status === "string" &&
      validStatuses.includes(lead.status)
        ? lead.status
        : "New";

    const newLead = await prisma.lead.create({
      data: {
        name,
        email,
        phone,
        industry,
        country,
        score,
        status,
        userId: session.user.id,
      },
    });

    return NextResponse.json(
      { success: true, lead: newLead },
      { status: 201 }
    );
  } catch (error) {
    console.error("CRM leads POST error:", error);

    return NextResponse.json(
      { error: "Failed to create CRM lead." },
      { status: 500 }
    );
  }
}

// PUT: Update a CRM lead
export async function PUT(request: Request) {
  try {
    const session = await getSession();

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
    const id = Number(body.id);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Invalid lead ID." },
        { status: 400 }
      );
    }

    const existingLead = await prisma.lead.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!existingLead) {
      return NextResponse.json(
        { error: "Lead not found." },
        { status: 404 }
      );
    }

    const data: {
      name?: string;
      email?: string;
      phone?: string;
      industry?: string;
      country?: string;
      score?: number;
      status?: string;
    } = {};

    for (const field of [
      "name",
      "email",
      "phone",
      "industry",
      "country",
    ] as const) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        if (typeof body[field] !== "string") {
          return NextResponse.json(
            { error: `Invalid value for ${field}.` },
            { status: 400 }
          );
        }

        data[field] = body[field].trim();
      }
    }

    if (data.email !== undefined) {
      data.email = data.email.trim().toLowerCase();
    
      if (!data.email) {
        return NextResponse.json(
          { error: "Email cannot be empty." },
          { status: 400 }
        );
      }
    
      const duplicate = await prisma.lead.findFirst({
        where: {
          userId: session.user.id,
          email: data.email,
          id: { not: id },
        },
      });

      if (duplicate) {
        return NextResponse.json(
          { error: "This email is already used by another lead." },
          { status: 409 }
        );
      }
    }

    if (body.score !== undefined) {
      if (
        typeof body.score !== "number" ||
        !Number.isInteger(body.score) ||
        body.score < 0 ||
        body.score > 100
      ) {
        return NextResponse.json(
          { error: "Score must be an integer between 0 and 100." },
          { status: 400 }
        );
      }

      data.score = body.score;
    }

    if (body.status !== undefined) {
      if (
        typeof body.status !== "string" ||
        !validStatuses.includes(body.status)
      ) {
        return NextResponse.json(
          { error: "Invalid lead status." },
          { status: 400 }
        );
      }

      data.status = body.status;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: "No valid fields provided." },
        { status: 400 }
      );
    }

    const updatedLead = await prisma.lead.update({
      where: {
        id,
        userId: session.user.id,
      },
      data,
    });

    return NextResponse.json({
      success: true,
      lead: updatedLead,
    });
  } catch (error) {
    console.error("CRM leads PUT error:", error);

    return NextResponse.json(
      { error: "Failed to update CRM lead." },
      { status: 500 }
    );
  }
}

// DELETE: Delete CRM leads
export async function DELETE(request: Request) {
  try {
    const session = await getSession();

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
      !ids.every(
        (id: unknown) =>
          typeof id === "number" &&
          Number.isInteger(id) &&
          id > 0
      )
    ) {
      return NextResponse.json(
        { error: "Invalid CRM lead IDs." },
        { status: 400 }
      );
    }

    const result = await prisma.lead.deleteMany({
      where: {
        id: { in: [...new Set(ids)] },
        userId: session.user.id,
      },
    });

    return NextResponse.json({
      success: true,
      deletedCount: result.count,
    });
  } catch (error) {
    console.error("CRM leads DELETE error:", error);

    return NextResponse.json(
      { error: "Failed to delete CRM leads." },
      { status: 500 }
    );
  }
}
