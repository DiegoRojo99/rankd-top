import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { adminAuth } from '@/lib/firebaseAdmin';

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string; itemId: string }> }) {
  try {
    const { id: listId, itemId } = await params;
    const { idToken } = await request.json();

    if (!idToken) {
      return NextResponse.json(
        { error: 'Authentication token is required' },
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
        { error: 'You can only delete items from your own lists' },
        { status: 403 }
      );
    }

    // Check if item exists and belongs to this list
    const item = await prisma.listItem.findUnique({
      where: { id: itemId }
    });

    if (!item || item.listId !== listId) {
      return NextResponse.json(
        { error: 'Item not found' },
        { status: 404 }
      );
    }

    // Delete the item
    await prisma.listItem.delete({
      where: { id: itemId }
    });

    // Reorder remaining items to fill the gap
    await prisma.listItem.updateMany({
      where: {
        listId: listId,
        position: {
          gt: item.position
        }
      },
      data: {
        position: {
          decrement: 1
        }
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting item:', error);
    return NextResponse.json(
      { error: 'Failed to delete item' },
      { status: 500 }
    );
  }
}