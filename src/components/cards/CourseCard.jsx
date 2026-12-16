import { Clock, ArrowRight, GraduationCap } from "lucide-react";

const CourseCard = ({ course, onViewDetails }) => {
  return (
    <div
      className="course-card"
      style={{ display: "flex", flexDirection: "column", height: "100%" }}
    >
      <div className="course-card-image">
        {course.imageUrl ? (
          <img src={course.imageUrl} alt={course.courseName} />
        ) : (
          <div className="course-image-placeholder">
            <GraduationCap size={42} />
          </div>
        )}

        <span className="course-degree-badge">{course.degreeType}</span>
      </div>

      <div
        className="course-card-content"
        style={{ display: "flex", flexDirection: "column", flexGrow: 1 }}
      >
        <div className="course-category">
          {course.categoryId?.name || course.categoryName || "Education"}
        </div>

        <h3>{course.courseName}</h3>

        <p className="course-description">
          {course.shortDescription ||
            course.description ||
            "Explore this course and discover the opportunities it offers."}
        </p>

        {/* Pushes info and button to the bottom uniformly */}
        <div style={{ marginTop: "auto" }}>
          <div className="course-info">
            <span>
              <Clock size={16} />
              {course.duration}
            </span>
            <span>{course.courseCode}</span>
          </div>

          <button
            className="course-details-button"
            onClick={() => onViewDetails(course._id)}
          >
            View Course
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
