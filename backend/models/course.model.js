const mongoose = require('mongoose');


const courseSchema = new mongoose.Schema({
  courseCode: {
    type: String,
    required: true,
    unique: true, 
  },
  prerequisites: {
    type: [String], 
    default: [],
  },
});


const Course = mongoose.model('Course', courseSchema);

module.exports = Course;