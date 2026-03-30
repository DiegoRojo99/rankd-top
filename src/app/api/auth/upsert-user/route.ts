import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { adminAuth } from '@/lib/firebaseAdmin';

export async function POST(req: NextRequest) {
  const { idToken } = await req.json();
  if (!idToken) return NextResponse.json({ error: 'Missing ID token' }, { status: 400 });

  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    const { uid, email, name, picture, firebase } = decoded;
    if (!email) return NextResponse.json({ error: 'Email not found in token' }, { status: 400 });
    const provider = firebase?.sign_in_provider || null;

    const user = await prisma.user.upsert({
      where: { email },
      update: {
        username: name || email,
        image: picture,
        provider,
        firebaseUid: uid,
      },
      create: {
        email,
        username: name || email,
        image: picture,
        provider,
        firebaseUid: uid,
      },
    });
    return NextResponse.json({ user });
  } 
  catch (e) { return NextResponse.json({ error: 'Invalid token' }, { status: 401 }); }
}
