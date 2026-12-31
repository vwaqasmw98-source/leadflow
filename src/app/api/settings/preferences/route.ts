
import { NextRequest, NextResponse } from "next/server";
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
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const preferences = await prisma.userPreferences.upsert({
      where: {
        userId: session.user.id,
      },
      update: {},
      create: {
        userId: session.user.id,
      },
    });

    return NextResponse.json({ preferences });
  } catch (error) {
    console.error("Fetch preferences error:", error);

    return NextResponse.json(
      { error: "Unable to fetch preferences." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const allowedTimezones = [
      "Asia/Karachi",
      "Asia/Dubai",
      "Asia/Kolkata",
      "Europe/London",
      "Europe/Berlin",
      "America/New_York",
      "America/Los_Angeles",
      "America/Chicago",
      "Australia/Sydney",
      "UTC",
    ];

    const allowedDateFormats = [
      "DD/MM/YYYY",
      "MM/DD/YYYY",
      "YYYY-MM-DD",
    ];

    const booleanFields = [
      "leadGenerationEmails",
      "followUpReminderEmails",
      "productUpdatesEmails",
    ] as const;

    if (
      typeof body.timezone !== "string" ||
      !allowedTimezones.includes(body.timezone)
    ) {
      return NextResponse.json(
        { error: "Invalid timezone." },
        { status: 400 }
      );
    }

    if (
      typeof body.dateFormat !== "string" ||
      !allowedDateFormats.includes(body.dateFormat)
    ) {
      return NextResponse.json(
        { error: "Invalid date format." },
        { status: 400 }
      );
    }

    for (const field of booleanFields) {
      if (typeof body[field] !== "boolean") {
        return NextResponse.json(
          { error: `Invalid ${field} value.` },
          { status: 400 }
        );
      }
    }

    const preferences = await prisma.userPreferences.upsert({
      where: {
        userId: session.user.id,
      },
      update: {
        timezone: body.timezone,
        dateFormat: body.dateFormat,
        leadGenerationEmails: body.leadGenerationEmails,
        followUpReminderEmails: body.followUpReminderEmails,
        productUpdatesEmails: body.productUpdatesEmails,
      },
      create: {
        userId: session.user.id,
        timezone: body.timezone,
        dateFormat: body.dateFormat,
        leadGenerationEmails: body.leadGenerationEmails,
        followUpReminderEmails: body.followUpReminderEmails,
        productUpdatesEmails: body.productUpdatesEmails,
      },
    });

    return NextResponse.json({
      message: "Preferences updated successfully.",
      preferences,
    });
  } catch (error) {
    console.error("Update preferences error:", error);

    return NextResponse.json(
      { error: "Unable to update preferences." },
      { status: 500 }
    );
  }
}
