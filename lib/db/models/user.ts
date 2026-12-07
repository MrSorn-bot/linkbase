import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    // scrypt hash (lib/auth/password.ts). Never selected unless asked for explicitly.
    passwordHash: { type: String, required: true, select: false },
    // Chosen at onboarding, not at signup, so it's optional until then.
    handle: {
      type: String,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-z0-9_-]+$/, // rules from ui.md (onboarding)
    },
  },
  { strict: true, strictQuery: 'throw', timestamps: true },
);

userSchema.index({ email: 1 }, { unique: true });
// Partial: only users who have picked a handle take part in the uniqueness check.
userSchema.index(
  { handle: 1 },
  { unique: true, partialFilterExpression: { handle: { $type: 'string' } } },
);

export type User = InferSchemaType<typeof userSchema>;
export const UserModel: Model<User> =
  (models.User as Model<User> | undefined) ?? model<User>('User', userSchema);
