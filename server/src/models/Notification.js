import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, maxlength: 160 },
    message: { type: String, required: true, maxlength: 600 },
    type: {
      type: String,
      enum: ['report_update', 'moderation', 'system', 'abuse'],
      default: 'report_update',
    },
    relatedReport: { type: mongoose.Schema.Types.ObjectId, ref: 'Report', default: null },
    isRead: { type: Boolean, default: false, index: true },
    readAt: { type: Date, default: null },
    // Staff acknowledgement is tracked separately so marking an item as read
    // in the admin activity feed never changes the citizen's unread state.
    isStaffRead: { type: Boolean, default: false, index: true },
    staffReadAt: { type: Date, default: null },
  },
  { timestamps: true },
);

notificationSchema.index({ recipient: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
