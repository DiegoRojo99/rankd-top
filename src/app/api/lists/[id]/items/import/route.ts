import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { adminAuth } from '@/lib/firebaseAdmin';
import { validateImportItems } from '@/lib/importItems';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: listId } = await params;
    const { items, idToken } = await request.json();
    const validationError = validateImportItems(items);
    if (validationError || typeof idToken !== 'string' || !idToken) {
      return NextResponse.json({ error: validationError || 'Authentication token is required' }, { status: 400 });
    }

    const { uid } = await adminAuth.verifyIdToken(idToken);
    const user = await prisma.user.findUnique({ where: { firebaseUid: uid } });
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const list = await prisma.list.findUnique({ where: { id: listId } });
    if (!list) return NextResponse.json({ error: 'List not found' }, { status: 404 });
    if (list.userId !== user.id) {
      return NextResponse.json({ error: 'You can only add items to your own lists' }, { status: 403 });
    }

    await prisma.$transaction(async (tx) => {
      const last = await tx.listItem.aggregate({ where: { listId }, _max: { position: true } });
      const start = last._max.position ?? 0;
      await tx.listItem.createMany({
        data: (items as string[]).map((name, index) => ({
          listId,
          name: name.trim(),
          position: start + index + 1,
        })),
      });
    });

    return NextResponse.json({ count: items.length }, { status: 201 });
  } catch (error) {
    console.error('Error importing list items:', error);
    return NextResponse.json({ error: 'Failed to import items. Please try again.' }, { status: 500 });
  }
}
