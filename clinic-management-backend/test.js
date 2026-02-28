import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('DB Connected');
    
    // Check users
    const users = await User.find({});
    console.log('All users:', users.map(u => ({ email: u.email, role: u.role })));
    
    // Check admin specifically
    const admin = await User.findOne({ email: 'admin@clinic.com' });
    if (admin) {
      console.log('Admin found:', admin.email);
      // Test password
      const isMatch = await admin.matchPassword('123456');
      console.log('Password match:', isMatch);
    } else {
      console.log('Admin not found!');
    }
    
    mongoose.disconnect();
  })
  .catch(err => console.log(err));