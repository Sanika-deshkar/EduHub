import TryCatch from "../middlewares/TryCatch.js";
import { Courses } from "../models/course.js";
import { Lecture } from "../models/Lecture.js";
import { User } from "../models/user.js";
import { Progress } from "../models/Progress.js";
/* ================= COURSES ================= */

export const getAllCourses = TryCatch(async (req, res) => {
  const courses = await Courses.find();
  res.json({ courses });
});

export const getSingleCourse = TryCatch(async (req, res) => {
  const course = await Courses.findById(req.params.id);
  res.json({ course });
});

/* ================= LECTURES ================= */

export const fetchLectures = TryCatch(async (req, res) => {
  const lectures = await Lecture.find({ course: req.params.id });
  const user = await User.findById(req.user._id);

  if (user.role === "admin") {
    return res.json({ lectures });
  }

  const isSubscribed = user.subscription.some(
    (courseId) => courseId.toString() === req.params.id.toString()
  );

  if (!isSubscribed) {
    return res.status(403).json({
      message: "You have not subscribed to this course",
    });
  }

  res.json({ lectures });
});

export const fetchLecture = TryCatch(async (req, res) => {
  const lecture = await Lecture.findById(req.params.id);
  if (!lecture) {
    return res.status(404).json({
      message: "Lecture not found",
    });
  }

  const user = await User.findById(req.user._id);

  if (user.role === "admin") {
    return res.json({ lecture });
  }

  const isSubscribed = user.subscription.some(
    (courseId) =>
      courseId.toString() === lecture.course.toString()
  );

  if (!isSubscribed) {
    return res.status(403).json({
      message: "You have not subscribed to this course",
    });
  }

  res.json({ lecture });
});


/* ================= USER COURSES ================= */

export const getMyCourses = TryCatch(async (req, res) => {
  const courses = await Courses.find({
    _id: { $in: req.user.subscription },
  });

  res.json({ courses });
});

/* ================= FAKE CHECKOUT ================= */

export const checkout = TryCatch(async (req, res) => {
  const user = await User.findById(req.user._id);
  const courseId = req.params.id;

  const course = await Courses.findById(courseId);

  if (!course) {
    return res.status(404).json({
      message: "Course not found",
    });
  }

  if (user.subscription.includes(courseId)) {
    return res.status(200).json({
      message: "Already enrolled",
    });
  }

  user.subscription.push(courseId);
  await user.save();

  await Progress.create({
    course: courseId,
    completedLectures: [],
    user: req.user._id,
  });

  res.status(200).json({
    message: "Enrollment successful",
  });
});


export const addProgress = TryCatch(async (req, res) => {
  const { course, lectureId } = req.query;

  if (!course || !lectureId) {
    return res.status(400).json({ message: "Course and lectureId are required" });
  }

  let progress = await Progress.findOne({
    user: req.user._id,
    course,
  });

  if (!progress) {
    progress = await Progress.create({
      user: req.user._id,
      course,
      completedLectures: [],
    });
  }

  if (progress.completedLectures.includes(lectureId)) {
    return res.json({
      message: "Progress recorded",
    });
  }

  progress.completedLectures.push(lectureId);

  await progress.save();

  res.status(201).json({
    message: "new Progress added",
  });
});

export const getYourProgress = TryCatch(async (req, res) => {
  const progress = await Progress.find({
    user: req.user._id,
    course: req.query.course,
  });

  if (!progress || progress.length === 0) {
    return res.status(404).json({ message: "No progress found" });
  }

  const allLectures = (await Lecture.find({ course: req.query.course })).length;

  const completedLectures = progress[0].completedLectures.length;

  const courseProgressPercentage =
    allLectures === 0 ? 0 : (completedLectures * 100) / allLectures;

  res.json({
    courseProgressPercentage,
    completedLectures,
    allLectures,
    progress,
  });
});
