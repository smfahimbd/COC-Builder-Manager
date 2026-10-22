export interface GameId {
  _id: string;
  name: string;
  builderCount: number;
  orderIndex: number;
  petHouseEnabled: boolean;
  upgrades: Upgrade[];
  createdAt: string;
  updatedAt: string;
}

export type UpgradeSlotType = 'builder' | 'laboratory' | 'pet-house';

export interface Upgrade {
  _id: string;
  name: string;
  slotType: UpgradeSlotType;
  startTime: string;
  endTime: string;
  duration: number;
}
