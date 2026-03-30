import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { adminAuth } from '@/lib/firebaseAdmin';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description, isPublic = true, tags = [], idToken } = body;

    if (!title || !idToken) {
      return NextResponse.json(
        { error: 'Title and authentication token are required' },
        { status: 400 }
      );
    }

    // Verify Firebase ID token
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    const firebaseUid = decodedToken.uid;
    if (!firebaseUid) {
      return NextResponse.json(
        { error: 'Invalid authentication token' },
        { status: 401 }
      );
    }

    // Find user in database
    console.log('Finding user with Firebase UID:', firebaseUid);
    const user = await prisma.user.findUnique({
      where: { firebaseUid }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Create the list with tags in a transaction
    const newList = await prisma.$transaction(async (tx) => {
      // Create the list first
      const list = await tx.list.create({
        data: {
          title,
          description,
          isPublic,
          userId: user.id,
        },
      });

      // Process tags if provided
      if (tags && Array.isArray(tags) && tags.length > 0) {
        for (const tagName of tags) {
          if (typeof tagName === 'string' && tagName.trim()) {
            const cleanTagName = tagName.trim().toLowerCase();
            
            // Find or create the tag
            let tag = await tx.tag.findUnique({
              where: { name: cleanTagName }
            });
            
            if (!tag) {
              tag = await tx.tag.create({
                data: {
                  name: cleanTagName,
                  color: '#6B7280' // Default color
                }
              });
            }
            
            // Create the list-tag relationship
            await tx.listTag.create({
              data: {
                listId: list.id,
                tagId: tag.id
              }
            });
          }
        }
      }

      // Return the list with all relationships
      return tx.list.findUnique({
        where: { id: list.id },
        include: {
          user: {
            select: {
              username: true,
              image: true,
            }
          },
          tags: {
            include: {
              tag: true
            }
          },
          _count: {
            select: {
              items: true,
              likes: true,
            }
          }
        }
      });
    });

    return NextResponse.json(newList, { status: 201 });
  } catch (error) {
    console.error('Error creating list:', error);
    return NextResponse.json(
      { error: 'Failed to create list' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const firebaseUid = searchParams.get('userId'); // This is actually the Firebase UID from frontend
    const isPublic = searchParams.get('public');
    const tagFilter = searchParams.get('tag');

    let whereClause: any = {};
    
    // If userId (Firebase UID) is provided, find the database user first
    if (firebaseUid) {
      const user = await prisma.user.findUnique({
        where: { firebaseUid }
      });
      
      if (!user) {
        return NextResponse.json(
          { error: 'User not found' },
          { status: 404 }
        );
      }
      
      whereClause.userId = user.id; // Use the database user ID
    }    
    
    if (isPublic === 'true') {
      whereClause.isPublic = true;
    }

    // Add tag filtering
    if (tagFilter) {
      whereClause.tags = {
        some: {
          tag: {
            name: {
              equals: tagFilter,
              mode: 'insensitive',
            },
          },
        },
      };
    }

    const lists = await prisma.list.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            username: true,
            image: true,
          }
        },
        tags: {
          include: {
            tag: true
          }
        },
        _count: {
          select: {
            items: true,
            likes: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(lists);
  } catch (error) {
    console.error('Error fetching lists:', error);
    return NextResponse.json(
      { error: 'Failed to fetch lists' },
      { status: 500 }
    );
  }
}