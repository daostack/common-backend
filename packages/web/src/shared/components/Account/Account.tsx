import React from "react";
import { useSelector } from "react-redux";
import { authentificated } from "../../../containers/Auth/store/selectors";
import "./index.scss";

const Account = () => {
  const isAuthorized = useSelector(authentificated());
  const userData = JSON.parse(localStorage.getItem("user") || "");

  return (
    <div className="account-wrapper">
      <div>{isAuthorized && userData?.displayName}</div>
    </div>
  );
};

export default Account;
