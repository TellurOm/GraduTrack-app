const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');

const Student = require('../models/student.model.js');
const Course = require('../models/course.model.js');
const { getCourseRecommendations } = require('../algorithms/graph.js');

router.post('/:studentId/courses', async (req, res) => {
  try {
    const { studentId } = req.params;
    const { courseCode } = req.body;

    if (!courseCode) {
      return res.status(400).json({ message: 'Course code is required' });
    }

    const courseExists = await Course.findOne({ courseCode: courseCode });
    if (!courseExists) {
      return res.status(404).json({ message: `Course '${courseCode}' not found.` });
    }
    

    const student = await Student.findOneAndUpdate(
      { studentId: studentId },
      { $addToSet: { coursesTaken: courseCode } },
      { new: true, upsert: true }
    );

    res.status(200).json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:studentId/recommendations', async (req, res) => {
  
  try {
    const student = await Student.findOne({ studentId: req.params.studentId });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    const allCourses = await Course.find({});
    const coursesTaken = student.coursesTaken;
    const recommendations = getCourseRecommendations(allCourses, coursesTaken);
    const db = admin.database();
    const metricsRef = db.ref('metrics/studentLookups');
    metricsRef.transaction((currentValue) => (currentValue || 0) + 1);
    res.json({ recommendations });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;