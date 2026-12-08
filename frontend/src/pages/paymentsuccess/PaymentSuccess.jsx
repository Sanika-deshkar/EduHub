import React, { useEffect } from "react";
import "./paymentSuccess.css";
import { Link, useParams } from "react-router-dom";
import api from "../../api";
import { UserData } from "../../context/UserContext";
import { CourseData } from "../../context/CourseContext";

const PaymentSuccess = () => {
  const params = useParams();
  const { user, fetchUser } = UserData();
  const { fetchMyCourse } = CourseData();

  useEffect(() => {
    const enrollCourse = async () => {
      try {
        await api.post(`/api/course/checkout/${params.id}`, {});
        await fetchUser();
        await fetchMyCourse();
      } catch (error) {
        console.log(error);
      }
    };

    enrollCourse();
  }, [params.id, fetchUser, fetchMyCourse]);

  return (
    <div className="payment-success-page">
      {user && (
        <div className="success-message">
          <h2>Payment Successful ✅</h2>
          <p>Your course subscription has been activated!</p>
          <p>Reference no: {params.id}</p>

          <Link to="/dashboard" className="common-btn">
            Go to Dashboard
          </Link>
        </div>
      )}
    </div>
  );
};

export default PaymentSuccess;
