const mongoose = require('mongoose');
const Course = require('./models/course.model.js');


const MONGO_URI = 'mongodb://localhost:27017/gradutrack';


const sampleCourses = [
  { courseCode: 'CS101', prerequisites: [] },
  { courseCode: 'MA201', prerequisites: [] },
  { courseCode: 'CS202', prerequisites: ['CS101'] },
  { courseCode: 'CS303', prerequisites: ['CS202'] },
  { courseCode: 'EE200', prerequisites: ['MA201'] },
];

const seedDatabase = async () => {
  try {
    
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected for seeding...');

    
    await Course.deleteMany({});
    console.log('Cleared existing courses.');

    
    await Course.insertMany(sampleCourses);
    console.log('Database seeded successfully!');

  } catch (error) {
    console.error('Error seeding database:', error.message);
  } finally {
    
    mongoose.connection.close();
    console.log('MongoDB connection closed.');
  }
};


seedDatabase();