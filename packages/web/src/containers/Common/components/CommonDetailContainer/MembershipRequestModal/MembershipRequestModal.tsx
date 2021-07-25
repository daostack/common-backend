import React, { useState } from "react";
import "./index.scss";
import MembershipRequestIntroduce from "./MembershipRequestIntroduce";
import MembershipRequestProgressBar from "./MembershipRequestProgressBar";
import MembershipRequestRules from "./MembershipRequestRules";
import MembershipRequestWelcome from "./MembershipRequestWelcome";

export interface IStageProps {
  setStage: Function;
}

export default function MembershipRequestModal() {
  const [stage, setStage] = useState(0); // TODO: should be saved in the localstorage for saving the progress?

  const renderCurrentStage = (stage: number) => {
    switch (stage) {
      case 0:
        return <MembershipRequestWelcome setStage={setStage} />;
      case 1:
        return <MembershipRequestIntroduce setStage={setStage} />;
      case 2:
        return <MembershipRequestRules setStage={setStage} />;
    }
  };

  return (
    <div className="membership-request-wrapper">
      <div className="top">
        {stage > 0 && (
          <img src="/icons/left-arrow.svg" alt="back" className="arrow-back" onClick={() => setStage(stage - 1)} />
        )}
        <div className="title">Membership Request</div>
      </div>
      {stage > 0 && <MembershipRequestProgressBar currentStage={stage} />}
      {renderCurrentStage(stage)}
    </div>
  );
}
