import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }  // adds createdAt + updatedAt automatically
);

// Pre-save hook — hashes a raw password before persisting.
// We store the hash on passwordHash so the field name makes the intent obvious.
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  // saltRounds = 12: good balance of security vs. cost on a free-tier server
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  next();
});

// Instance method — compare a plaintext candidate against the stored hash.
// Used in login flow; keeps comparison logic co-located with the model.
userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.passwordHash);
};

const User = mongoose.model('User', userSchema);
export default User;
