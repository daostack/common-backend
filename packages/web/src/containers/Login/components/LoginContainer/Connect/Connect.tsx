import React from "react";
import "./index.scss";

const Connect = () => {
  return (
    <div className="connect-wrapper">
      <img src="/assets/images/people-pyramid.svg" alt="people pyramid" height="200px" />
      <span className="title">Be a part of Common</span>
      <span className="sub-text">Connect your account to join this Common</span>
      <button className="connect-button">
        <img src="/icons/google.svg" alt="google" />
        <span>Continue with Google</span>
      </button>
      <button className="connect-button">
        <img src="/icons/apple.svg" alt="apple" />
        <span>Continue with Apple</span>
      </button>
      <span className="sub-text">
        By using Common you agree to the app’s{" "}
        <a
          className="terms-of-use"
          href={require("../../../../../shared/assets/terms_and_conditions.pdf")}
          target="_blank"
          rel="noopener noreferrer"
        >
          terms of use
        </a>
      </span>
    </div>
  );
};

export default Connect;
