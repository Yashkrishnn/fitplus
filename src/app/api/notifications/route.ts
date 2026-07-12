'use strict';

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const notifications = await prisma.notification.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return NextResponse.json(notifications);
  } catch (error) {
    console.error('Fetch notifications error:', error);
    return NextResponse.json(
      { error: 'An error occurred fetching notifications' },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { read } = body;

    const updated = await prisma.notification.updateMany({
      where: {
        userId: session.user.id,
        read: !read, // Only update unread if we're setting to read
      },
      data: { read },
    });

    return NextResponse.json({ success: true, count: updated.count });
  } catch (error) {
    console.error('Update notifications error:', error);
    return NextResponse.json(
      { error: 'An error occurred updating notifications' },
      { status: 500 }
    );
  }
}
