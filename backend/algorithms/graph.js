function getCourseRecommendations(allCourses, coursesTaken) {
  
  const takenCoursesSet = new Set(coursesTaken);
  const recommendations = [];

  for (const course of allCourses) {
    if (takenCoursesSet.has(course.courseCode)) {
      continue;
    }

    const prerequisitesMet = course.prerequisites.every(prereq =>
      takenCoursesSet.has(prereq)
    );

    if (prerequisitesMet) {
      recommendations.push(course.courseCode);
    }
  }

  return recommendations;
}

module.exports = { getCourseRecommendations };