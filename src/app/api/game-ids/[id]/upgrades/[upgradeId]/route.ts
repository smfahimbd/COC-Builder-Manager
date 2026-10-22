import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import GameId from '@/models/GameId';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; upgradeId: string }> }
) {
  try {
    await connectDB();
    const body = await request.json();
    const { name, duration } = body;
    const { id, upgradeId } = await params;

    if (
      (name !== undefined && (typeof name !== 'string' || !name.trim()))
      || (duration !== undefined && (!Number.isFinite(Number(duration)) || Number(duration) < 1))
    ) {
      return NextResponse.json({ error: 'Provide a valid upgrade name and duration' }, { status: 400 });
    }

    const gameId = await GameId.findById(id);
    if (!gameId) {
      return NextResponse.json({ error: 'Game ID not found' }, { status: 404 });
    }

    const upgrade = gameId.upgrades.find((u) => u._id?.toString() === upgradeId);
    if (!upgrade) {
      return NextResponse.json({ error: 'Upgrade not found' }, { status: 404 });
    }

    if (name !== undefined) upgrade.name = name.trim();
    if (duration !== undefined) {
      upgrade.duration = Math.floor(Number(duration));
      const startTime = new Date();
      upgrade.startTime = startTime;
      upgrade.endTime = new Date(startTime.getTime() + upgrade.duration * 60 * 1000);
    }

    await gameId.save();

    return NextResponse.json(gameId, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Failed to update upgrade' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; upgradeId: string }> }
) {
  try {
    await connectDB();
    const { id, upgradeId } = await params;
    const gameId = await GameId.findById(id);
    if (!gameId) {
      return NextResponse.json({ error: 'Game ID not found' }, { status: 404 });
    }

    const upgradeIndex = gameId.upgrades.findIndex((u) => u._id?.toString() === upgradeId);
    if (upgradeIndex === -1) {
      return NextResponse.json({ error: 'Upgrade not found' }, { status: 404 });
    }

    gameId.upgrades.splice(upgradeIndex, 1);
    await gameId.save();

    return NextResponse.json(gameId, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Failed to delete upgrade' }, { status: 500 });
  }
}
