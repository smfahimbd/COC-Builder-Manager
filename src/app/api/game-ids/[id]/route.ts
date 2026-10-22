import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import GameId from '@/models/GameId';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const body = await request.json();
    const { id } = await params;

    const update: Record<string, string | number | boolean> = {};
    if (body.name !== undefined) {
      if (typeof body.name !== 'string' || !body.name.trim()) {
        return NextResponse.json({ error: 'Name is required' }, { status: 400 });
      }
      update.name = body.name.trim();
    }
    if (body.builderCount !== undefined) {
      const builderCount = Number(body.builderCount);
      if (!Number.isInteger(builderCount) || builderCount < 1 || builderCount > 20) {
        return NextResponse.json({ error: 'Builder count must be between 1 and 20' }, { status: 400 });
      }
      update.builderCount = builderCount;
    }
    if (body.petHouseEnabled !== undefined) {
      if (typeof body.petHouseEnabled !== 'boolean') {
        return NextResponse.json({ error: 'Pet House status must be true or false' }, { status: 400 });
      }
      if (!body.petHouseEnabled) {
        const existing = await GameId.findById(id);
        if (!existing) {
          return NextResponse.json({ error: 'Game ID not found' }, { status: 404 });
        }
        const activePetHouseUpgrade = existing.upgrades.some(
          (upgrade) => upgrade.slotType === 'pet-house' && upgrade.endTime > new Date()
        );
        if (activePetHouseUpgrade) {
          return NextResponse.json({ error: 'Cancel the active Pet House timer before hiding this slot' }, { status: 409 });
        }
      }
      update.petHouseEnabled = body.petHouseEnabled;
      update.petHousePreferenceSet = true;
    }
    if (Object.keys(update).length === 0) {
      return NextResponse.json({ error: 'No account changes provided' }, { status: 400 });
    }

    const gameId = await GameId.findByIdAndUpdate(id, update, { new: true, runValidators: true });

    if (!gameId) {
      return NextResponse.json({ error: 'Game ID not found' }, { status: 404 });
    }

    return NextResponse.json(gameId, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update game ID';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const gameId = await GameId.findByIdAndDelete(id);

    if (!gameId) {
      return NextResponse.json({ error: 'Game ID not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Game ID deleted successfully' }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Failed to delete game ID' }, { status: 500 });
  }
}
