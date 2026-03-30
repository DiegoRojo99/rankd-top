import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { adminAuth } from '@/lib/firebaseAdmin';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: listId } = await params;
    const body = await request.json();
    const { itemIds, idToken } = body; // Array of item IDs in new order

    if (!idToken || !itemIds || !Array.isArray(itemIds)) {
      return NextResponse.json(
        { error: 'Item IDs array and authentication token are required' },
        { status: 400 }
      );
    }

    // Verify Firebase ID token
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    const firebaseUid = decodedToken.uid;

    // Find user in database
    const user = await prisma.user.findUnique({
      where: { firebaseUid }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if user owns this list
    const list = await prisma.list.findUnique({
      where: { id: listId }
    });

    if (!list) {
      return NextResponse.json(
        { error: 'List not found' },
        { status: 404 }
      );
    }

    if (list.userId !== user.id) {
      return NextResponse.json(
        { error: 'You can only reorder items in your own lists' },
        { status: 403 }
      );
    }

    // Update positions for each item
    const updatePromises = itemIds.map((itemId: string, index: number) =>
      prisma.listItem.update({
        where: {
          id: itemId,
          listId: listId, // Ensure item belongs to this list
        },
        data: {
          position: index + 1,
        },
      })
    );

    await Promise.all(updatePromises);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error reordering items:', error);
    return NextResponse.json(
      { error: 'Failed to reorder items' },
      { status: 500 }
    );
  }
}