import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import GameId from '@/models/GameId';
import { Types } from 'mongoose';

export async function PUT(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();
    const ids = body?.ids;

    if (
      !Array.isArray(ids)
      || ids.some((id: unknown) => typeof id !== 'string' || !Types.ObjectId.isValid(id))
      || new Set(ids).size !== ids.length
    ) {
      return NextResponse.json({ error: 'Provide a valid, unique ordered list of account IDs' }, { status: 400 });
    }

    const currentIds = await GameId.find({}).distinct('_id');
    const currentIdStrings = currentIds.map((id) => id.toString());
    const requestedSet = new Set(ids as string[]);
    if (
      currentIdStrings.length !== ids.length
      || currentIdStrings.some((id) => !requestedSet.has(id))
    ) {
      return NextResponse.json({ error: 'The ordered list must include every account exactly once' }, { status: 400 });
    }

    await GameId.bulkWrite(
      (ids as string[]).map((id, orderIndex) => ({
        updateOne: {
          filter: { _id: new Types.ObjectId(id) },
          update: { $set: { orderIndex } },
        },
      }))
    );

    const gameIds = await GameId.find({}).sort({ orderIndex: 1 });
    return NextResponse.json(gameIds, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to save account order';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
