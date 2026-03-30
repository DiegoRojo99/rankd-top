import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    let whereClause: any = {};
    
    if (query) {
      whereClause.name = {
        contains: query,
        mode: 'insensitive'
      };
    }

    const tags = await prisma.tag.findMany({
      where: whereClause,
      include: {
        _count: {
          select: {
            lists: true
          }
        }
      },
      orderBy: [
        { name: 'asc' }
      ],
      take: 50 // Limit to prevent too many results
    });

    return NextResponse.json(tags);
  } catch (error) {
    console.error('Error fetching tags:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tags' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, color } = body;

    if (!name || typeof name !== 'string') {
      return NextResponse.json(
        { error: 'Tag name is required and must be a string' },
        { status: 400 }
      );
    }

    // Clean and validate the tag name
    const cleanName = name.trim().toLowerCase();
    if (cleanName.length < 2 || cleanName.length > 30) {
      return NextResponse.json(
        { error: 'Tag name must be between 2 and 30 characters' },
        { status: 400 }
      );
    }

    // Check if tag already exists
    const existingTag = await prisma.tag.findUnique({
      where: { name: cleanName }
    });

    if (existingTag) {
      return NextResponse.json(existingTag);
    }

    // Create new tag
    const newTag = await prisma.tag.create({
      data: {
        name: cleanName,
        color: color || '#6B7280' // Default gray color
      }
    });

    return NextResponse.json(newTag, { status: 201 });
  } catch (error) {
    console.error('Error creating tag:', error);
    return NextResponse.json(
      { error: 'Failed to create tag' },
      { status: 500 }
    );
  }
}