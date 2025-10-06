const mongoose = require('mongoose');


const studentSchema = new mongoose.Schema({
  studentId: {
    type: String,
    required: true,
    unique: true, 
  },
  coursesTaken: {
    type: [String], 
    default: [],
  },
});

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;