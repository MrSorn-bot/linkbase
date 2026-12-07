import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

// One fixed-window counter per key (security.md §3). MongoDB's TTL monitor deletes the
// document once expiresAt passes, which resets the window.
const rateLimitSchema = new Schema(
  {
    key: { type: String, required: true },
    count: { type: Number, required: true, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { strict: true, strictQuery: 'throw' },
);

rateLimitSchema.index({ key: 1 }, { unique: true });
rateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type RateLimit = InferSchemaType<typeof rateLimitSchema>;
export const RateLimitModel: Model<RateLimit> =
  (models.RateLimit as Model<RateLimit> | undefined) ??
  model<RateLimit>('RateLimit', rateLimitSchema);
