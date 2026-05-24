import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ['admin', 'operator'], default: 'operator' },
    avatar: { type: String, default: '' },
    settings: {
      theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
      notifications: {
        email: { type: Boolean, default: true },
        sound: { type: Boolean, default: true },
        push: { type: Boolean, default: true },
      },
      aiSensitivity: { type: Number, default: 75, min: 0, max: 100 },
    },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model('User', userSchema);
