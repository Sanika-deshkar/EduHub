import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../api";

const CourseContext = createContext();

export const CourseContextProvider = ({ children }) => {
  const [courses, setCourses] = useState([]);
  const [course, setCourse] = useState(null);
  const [myCourse, setMyCourse] = useState([]);

  // public route – no auth needed
  const fetchCourses = useCallback(async () => {
    try {
      const { data } = await api.get("/api/course/all");
      setCourses(data.courses);
    } catch (error) {
      console.log(error);
    }
  }, []);

  // public route – no auth needed
  const fetchCourse = useCallback(async (id) => {
    try {
      const { data } = await api.get(`/api/course/${id}`);
      setCourse(data.course);
    } catch (error) {
      console.log(error);
    }
  }, []);

  // protected route – needs auth token
  const fetchMyCourse = useCallback(async () => {
    try {
      const { data } = await api.get("/api/mycourse");
      setMyCourse(data.courses);
    } catch (error) {
      console.log(error);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/course/all")
      .then(({ data }) => {
        if (!cancelled) {
          setCourses(data.courses);
        }
      })
      .catch((error) => {
        console.log(error);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <CourseContext.Provider
      value={{
        courses,
        fetchCourses,
        fetchCourse,
        course,
        myCourse,
        fetchMyCourse,
      }}
    >
      {children}
    </CourseContext.Provider>
  );
};

export const CourseData = () => useContext(CourseContext);
