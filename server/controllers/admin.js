import TryCatch from "../middlewares/TryCatch.js";

import { Courses } from "../models/course.js";
import { Lecture } from "../models/Lecture.js";
import fs from "fs"
import { User } from "../models/user.js";

export const createCourse=TryCatch(async(req,res)=>{
    const {title,description,category,createdBy,duration,price}=req.body

    const image=req.file;

    await Courses.create({
        title,description,category,createdBy,
        image:image?.path?.replace(/\\/g, "/"),
        duration,
        price,
    });

    res.status(201).json({
        message:"Course Created Succesfully",

    });



});

export const addLecture=TryCatch(async(req,res)=>{
    const course = await  Courses.findById(req.params.id);

    if(!course)
        return res.status(404).json({
           message:"No course with this id",
    });

    const {title,description} = req.body

    const file=req.file

    const lecture = await Lecture.create({
        title,
        description,
        video:file?.path?.replace(/\\/g, "/"),
        course:course._id,

    });

    res.status(201).json({
        message:"Lecture added",
        lecture,

    })



})

const unlinkSafe = (filePath) =>
    new Promise((resolve) => {
        if (!filePath) return resolve();
        fs.unlink(filePath, resolve);
    });

export const deleteLecture = TryCatch(async(req,res)=>{
    const lecture=await Lecture.findById(req.params.id);
    if (!lecture) {
        return res.status(404).json({ message: "Lecture not found" });
    }

    await unlinkSafe(lecture.video);

    await lecture.deleteOne();

    res.json({message:"Lecture Deleted"});

});

export const deleteCourse = TryCatch(async(req,res)=>{
    const course = await Courses.findById(req.params.id)
    if (!course) {
        return res.status(404).json({ message: "Course not found" });
    }

    const lectures = await Lecture.find({course: course._id})

    await Promise.all(
        lectures.map((lecture) => unlinkSafe(lecture.video))
    );

    await unlinkSafe(course.image);

    await Lecture.find({course: req.params.id}).deleteMany()

    await course.deleteOne()

    await User.updateMany({},{$pull:{subscription:req.params.id}});
    res.json({
        message:"Course Deleted",
    })
});


export const getAllStats = TryCatch(async(req,res)=>{
    const totalCourses = (await Courses.find()).length;
    const totalLectures=(await Lecture.find()).length;
    const totalUsers =(await User.find()).length;
 
    const stats ={
        totalCourses,
        totalLectures,
        totalUsers,
    };
    res.json({
        stats,
    })
})

export const getAllUser = TryCatch(async(req,res)=>{
    const users = await User.find({_id:{$ne: req.user._id}}).select("-password");
    
    res.json({
        users
    })
})

export const updateRole = TryCatch(async (req, res) => {
  
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  if (user.role === "user") {
    user.role = "admin";
    await user.save();

    return res.status(200).json({
      message: "Role updated to admin",
    });
  }

  if (user.role === "admin") {
    user.role = "user";
    await user.save();

    return res.status(200).json({
      message: "Role updated",
    });
  }
});