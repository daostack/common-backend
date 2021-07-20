import React, { useState } from "react";
import "./index.scss";

export default function MembershipRequestModal() {
  const [stage, setStage] = useState(0); // TODO: should be saved in the localstorage for saving the progress?
  return <div>Membership Request Process</div>;
}
