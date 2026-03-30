import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const list = await prisma.list.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            username: true,
            image: true,
            firebaseUid: true,
          }
        },
        items: {
          orderBy: {
            position: 'asc'
          }
        },
        tags: {
          include: {
            tag: true
          }
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          }
        }
      }
    });

    if (!list) {
      return NextResponse.json(
        { error: 'List not found' },
        { status: 404 }
      );
    }

    // Check if list is private and user doesn't own it
    if (!list.isPublic) {
      // For now, we'll show private lists. You might want to add auth check here
      // to verify the user owns this list before showing it
    }

    return NextResponse.json(list);
  } catch (error) {
    console.error('Error fetching list:', error);
    return NextResponse.json(
      { error: 'Failed to fetch list' },
      { status: 500 }
    );
  }
}