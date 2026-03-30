import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { adminAuth } from '@/lib/firebaseAdmin';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: listId } = await params;
    const body = await request.json();
    const { name, image, note, idToken } = body;

    if (!name || !idToken) {
      return NextResponse.json(
        { error: 'Item name and authentication token are required' },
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
      where: { id: listId },
      include: { _count: { select: { items: true } } }
    });

    if (!list) {
      return NextResponse.json(
        { error: 'List not found' },
        { status: 404 }
      );
    }

    if (list.userId !== user.id) {
      return NextResponse.json(
        { error: 'You can only add items to your own lists' },
        { status: 403 }
      );
    }

    // Create the item with next position
    const newItem = await prisma.listItem.create({
      data: {
        name,
        image: image || null,
        note: note || null,
        position: list._count.items + 1, // Add to end
        listId,
      },
    });

    return NextResponse.json(newItem, { status: 201 });
  } catch (error) {
    console.error('Error adding item to list:', error);
    return NextResponse.json(
      { error: 'Failed to add item to list' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: listId } = await params;

    const items = await prisma.listItem.findMany({
      where: { listId },
      orderBy: { position: 'asc' }
    });

    return NextResponse.json(items);
  } catch (error) {
    console.error('Error fetching list items:', error);
    return NextResponse.json(
      { error: 'Failed to fetch list items' },
      { status: 500 }
    );
  }
}