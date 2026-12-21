import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { adminAuth } from '@/lib/firebaseAdmin';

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

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { title, description, isPublic, tags, idToken } = body as Record<string, unknown>;
  if (typeof idToken !== 'string' || !idToken.trim()) {
    return NextResponse.json({ error: 'Authentication token is required' }, { status: 400 });
  }
  if (typeof title !== 'string' || !title.trim() || title.length > 100) {
    return NextResponse.json({ error: 'Title is required and must be at most 100 characters' }, { status: 400 });
  }
  if (typeof description !== 'string' || description.length > 500) {
    return NextResponse.json({ error: 'Description must be at most 500 characters' }, { status: 400 });
  }
  if (typeof isPublic !== 'boolean') {
    return NextResponse.json({ error: 'Visibility must be public or private' }, { status: 400 });
  }
  if (!Array.isArray(tags) || tags.some(tag => typeof tag !== 'string' || !tag.trim() || tag.trim().length > 30)) {
    return NextResponse.json({ error: 'Tags must be non-empty names of at most 30 characters' }, { status: 400 });
  }
  const tagNames = [...new Set((tags as string[]).map(tag => tag.trim().toLowerCase()))];

  try {
    let uid: string;
    try {
      ({ uid } = await adminAuth.verifyIdToken(idToken));
    } catch (error) {
      const code = typeof error === 'object' && error !== null && 'code' in error ? error.code : undefined;
      if (code === 'auth/invalid-id-token' || code === 'auth/id-token-expired' ||
          code === 'auth/id-token-revoked' || code === 'auth/argument-error') {
        return NextResponse.json({ error: 'Invalid or expired authentication token' }, { status: 401 });
      }
      throw error;
    }

    const user = await prisma.user.findUnique({ where: { firebaseUid: uid } });
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const { id } = await params;
    const list = await prisma.list.findUnique({ where: { id }, select: { userId: true } });
    if (!list) return NextResponse.json({ error: 'List not found' }, { status: 404 });
    if (list.userId !== user.id) {
      return NextResponse.json({ error: 'You can only edit your own lists' }, { status: 403 });
    }

    const updated = await prisma.$transaction(async tx => {
      await tx.list.update({
        where: { id, userId: user.id },
        data: { title: title.trim(), description: description.trim() || null, isPublic },
      });
      await tx.listTag.deleteMany({ where: { listId: id } });
      for (const name of tagNames) {
        const tag = await tx.tag.upsert({
          where: { name },
          update: {},
          create: { name, color: '#6B7280' },
        });
        await tx.listTag.create({ data: { listId: id, tagId: tag.id } });
      }
      return tx.list.findUniqueOrThrow({
        where: { id },
        select: {
          title: true,
          description: true,
          isPublic: true,
          tags: { include: { tag: true } },
        },
      });
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating list:', error);
    return NextResponse.json({ error: 'Failed to update list. Please try again.' }, { status: 500 });
  }
}
