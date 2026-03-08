import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../src/models/User.js';

dotenv.config();

const createAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.DATABASE_URL);
    console.log('✅ Connected to MongoDB');

    const email = process.argv[2] || 'admin@jobmanagement.com';
    const password = process.argv[3] || 'admin123';
    const name = process.argv[4] || 'Admin User';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email });
    if (existingAdmin) {
      console.log(`⚠️  User with email ${email} already exists. Updating to admin...`);
      existingAdmin.role = 'admin';
      existingAdmin.is_approved = true;
      await existingAdmin.save();
      console.log(`✅ User ${email} updated to admin successfully!`);
    } else {
      // Create new admin user
      const admin = await User.create({
        name,
        email,
        password, // Will be hashed by pre-save hook
        role: 'admin',
        is_approved: true
      });
      console.log(`✅ Admin user created successfully!`);
      console.log(`   Email: ${email}`);
      console.log(`   Password: ${password}`);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin:', error);
    process.exit(1);
  }
};

createAdmin();
