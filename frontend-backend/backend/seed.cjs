require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/org_login';

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['Admin', 'Staff', 'Student'], required: true },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model('User', userSchema);

(async () => {
  try {
    await mongoose.connect(MONGO_URI);

    const plainPassword = '123456';
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    const users = [
      { username: 'nikita', password: hashedPassword, role: 'Admin' },
      { username: 'staff1', password: hashedPassword, role: 'Staff' },
      { username: 'student1', password: hashedPassword, role: 'Student' },
    ];

    for (const u of users) {
      await User.updateOne({ username: u.username }, { $set: u }, { upsert: true });
    }

    console.log('Users seeded with hashed passwords in MongoDB!');
    process.exit(0);
  } catch (e) {
    console.error('Seed error:', e.message);
    process.exit(1);
  }
})();