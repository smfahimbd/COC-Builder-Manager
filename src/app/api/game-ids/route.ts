import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import GameId from '@/models/GameId';

async function getOrderedGameIds() {
  const gameIds = await GameId.find({}).sort({ createdAt: -1, _id: 1 });
  const indexed = gameIds.filter((gameId) => Number.isInteger(gameId.orderIndex));

  if (indexed.length === 0) {
    for (const [orderIndex, gameId] of gameIds.entries()) {
      gameId.orderIndex = orderIndex;
      await gameId.save();
    }
  } else if (indexed.length < gameIds.length) {
    let nextIndex = Math.max(...indexed.map((gameId) => gameId.orderIndex ?? -1)) + 1;
    for (const gameId of gameIds) {
      if (!Number.isInteger(gameId.orderIndex)) {
        gameId.orderIndex = nextIndex++;
        await gameId.save();
      }
    }
  }

  // Earlier versions enabled Pet House for every account by default. Convert
  // those legacy defaults to opt-in, while preserving any active Pet House timer.
  const now = new Date();
  for (const gameId of gameIds) {
    if (gameId.petHousePreferenceSet) continue;
    const hasActivePetHouseUpgrade = gameId.upgrades.some(
      (upgrade) => upgrade.slotType === 'pet-house' && upgrade.endTime > now
    );
    gameId.petHouseEnabled = hasActivePetHouseUpgrade;
    gameId.petHousePreferenceSet = true;
    await gameId.save();
  }

  return gameIds.sort((a, b) =>
    (a.orderIndex ?? Number.MAX_SAFE_INTEGER) - (b.orderIndex ?? Number.MAX_SAFE_INTEGER)
    || a.createdAt.getTime() - b.createdAt.getTime()
  );
}

export async function GET() {
  try {
    await connectDB();
    const gameIds = await getOrderedGameIds();
    return NextResponse.json(gameIds, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch game IDs';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();
    const { name, builderCount, petHouseEnabled } = body;

    if (typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const cleanedName = name.trim();
    const existingGameId = await GameId.findOne({ name: cleanedName });
    if (existingGameId) {
      return NextResponse.json({ error: 'Game ID with this name already exists' }, { status: 400 });
    }

    const gameIds = await getOrderedGameIds();
    const parsedBuilderCount = Number(builderCount ?? 5);
    if (!Number.isInteger(parsedBuilderCount) || parsedBuilderCount < 1 || parsedBuilderCount > 20) {
      return NextResponse.json({ error: 'Builder count must be between 1 and 20' }, { status: 400 });
    }

    const parsedPetHouseEnabled = petHouseEnabled === true;

    const gameId = await GameId.create({
      name: cleanedName,
      builderCount: parsedBuilderCount,
      orderIndex: gameIds.length ? Math.max(...gameIds.map((item) => item.orderIndex ?? -1)) + 1 : 0,
      petHouseEnabled: parsedPetHouseEnabled,
      petHousePreferenceSet: true,
      upgrades: [],
    });

    return NextResponse.json(gameId, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create game ID';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
