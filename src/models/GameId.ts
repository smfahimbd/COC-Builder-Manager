import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUpgrade {
  _id?: string;
  name: string;
  slotType: 'builder' | 'laboratory' | 'pet-house';
  startTime: Date;
  endTime: Date;
  duration: number; // in minutes
}

export interface IGameId extends Document {
  name: string;
  builderCount: number;
  orderIndex?: number;
  petHouseEnabled: boolean;
  petHousePreferenceSet: boolean;
  upgrades: IUpgrade[];
  createdAt: Date;
  updatedAt: Date;
}

const UpgradeSchema = new Schema<IUpgrade>(
  {
    name: { type: String, required: true },
    slotType: {
      type: String,
      enum: ['builder', 'laboratory', 'pet-house'],
      default: 'builder',
      required: true,
    },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    duration: { type: Number, required: true },
  },
  { _id: true }
);

const GameIdSchema = new Schema<IGameId>(
  {
    name: { type: String, required: true, unique: true },
    builderCount: { type: Number, required: true, default: 5 },
    orderIndex: { type: Number, min: 0 },
    petHouseEnabled: { type: Boolean, default: false },
    petHousePreferenceSet: { type: Boolean, default: false },
    upgrades: { type: [UpgradeSchema], default: [] },
  },
  {
    timestamps: true,
  }
);

const GameId: Model<IGameId> = mongoose.models.GameId || mongoose.model<IGameId>('GameId', GameIdSchema);

export default GameId;
