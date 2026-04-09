require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Room = require('../models/Room');
const { ALL_ROOMS } = require('../config/constants');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    for (const roomData of ALL_ROOMS) {
      await Room.findOneAndUpdate(
        { slug: roomData.slug },
        roomData,
        { upsert: true, new: true }
      );
      console.log(`Seeded room: ${roomData.name} (${roomData.nativeName})`);
    }

    console.log(`\nSeeded ${ALL_ROOMS.length} rooms successfully!`);
    console.log('Language rooms: 10 | Topic rooms: 8');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();
