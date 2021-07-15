import React, { useState } from "react";
import { Connect } from "../../components/LoginContainer/Connect";
import "./index.scss";

const LoginContainer = () => {
  const [signed, setSigned] = useState(false); // TODO: needs to be from local storage?

  return (
    <div className="login-wrapper">
      <Connect />
    </div>
  );
};

export default LoginContainer;
