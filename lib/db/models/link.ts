import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

const linkSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    url: { type: String, required: true, trim: true }, // http(s) only, checked by linkInputSchema
    // visibility, order: TBD (ui.md → LinkRow)
  },
  { strict: true, strictQuery: 'throw', timestamps: true },
);

// Serves every owner-scoped query and the dashboard's newest-first list.
linkSchema.index({ userId: 1, createdAt: -1 });

export type Link = InferSchemaType<typeof linkSchema>;
export const LinkModel: Model<Link> =
  (models.Link as Model<Link> | undefined) ?? model<Link>('Link', linkSchema);
