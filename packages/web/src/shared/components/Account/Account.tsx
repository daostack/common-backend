import React from "react";
import { useSelector } from "react-redux";
import { authentificated } from "../../../containers/Auth/store/selectors";
import { User } from "../../models";
import "./index.scss";

const Account = () => {
  const isAuthorized = useSelector(authentificated());
  let userData: User | null = null;

  try {
    userData = JSON.parse(localStorage.getItem("user") || "");
  } catch (err) {
    console.error(err);
  }

  return (
    <div className="account-wrapper">
      <img src={userData?.photoURL} className="avatar" alt="user avatar" />
      <div>{isAuthorized && userData?.displayName}</div>
    </div>
  );
};

export default Account;
