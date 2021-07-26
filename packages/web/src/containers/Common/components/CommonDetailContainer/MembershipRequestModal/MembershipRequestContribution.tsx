import React from "react";
import "./index.scss";
import { IStageProps } from "./MembershipRequestModal";

export default function MembershipRequestContribution(props: IStageProps) {
  return (
    <div className="membership-request-content membership-request-contribution">
      <div className="sub-title">Personal Contribution</div>
      <div className="sub-text">Select the amount you would like to contribute ($10 min.)</div>
      <button className="button-blue" onClick={() => props.setStage(4)}>
        Continue
      </button>
    </div>
  );
}
