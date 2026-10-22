import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import GameId from '@/models/GameId';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const body = await request.json();
    const { name, duration, slotType = 'builder' } = body;
    const { id } = await params;

    if (
      typeof name !== 'string'
      || !name.trim()
      || !Number.isFinite(Number(duration))
      || Number(duration) < 1
      || !['builder', 'laboratory', 'pet-house'].includes(slotType)
    ) {
      return NextResponse.json({ error: 'A valid name, duration, and timer slot are required' }, { status: 400 });
    }

    const gameId = await GameId.findById(id);
    if (!gameId) {
      return NextResponse.json({ error: 'Game ID not found' }, { status: 404 });
    }

    const normalizedSlotType = slotType as 'builder' | 'laboratory' | 'pet-house';
    const activeUpgrades = gameId.upgrades.filter((upgrade) => upgrade.endTime > new Date());

    if (normalizedSlotType === 'pet-house' && !gameId.petHouseEnabled) {
      return NextResponse.json({ error: 'Enable the Pet House before adding its timer' }, { status: 400 });
    }
    if (normalizedSlotType !== 'builder' && activeUpgrades.some((upgrade) => upgrade.slotType === normalizedSlotType)) {
      return NextResponse.json({ error: 'This timer slot already has an active upgrade' }, { status: 409 });
    }
    if (normalizedSlotType === 'builder' && activeUpgrades.filter((upgrade) => upgrade.slotType === 'builder').length >= gameId.builderCount) {
      return NextResponse.json({ error: 'No free builders available' }, { status: 400 });
    }

    const startTime = new Date();
    const parsedDuration = Math.floor(Number(duration));
    const endTime = new Date(startTime.getTime() + parsedDuration * 60 * 1000);

    gameId.upgrades.push({
      name: name.trim(),
      slotType: normalizedSlotType,
      startTime,
      endTime,
      duration: parsedDuration,
    });

    await gameId.save();

    return NextResponse.json(gameId, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to add upgrade';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
