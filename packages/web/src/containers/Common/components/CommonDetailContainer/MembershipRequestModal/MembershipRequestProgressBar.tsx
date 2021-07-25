import React from "react";
import "./index.scss";

interface IProps {
  currentStage: number;
}

export default function MembershipRequestProgressBar(props: IProps) {
  const { currentStage } = props;

  const getIconSuffix = (stage: number, currentStage: number): string => {
    if (currentStage === stage) {
      return "current";
    } else if (currentStage > stage) {
      return "done";
    } else {
      return "gray";
    }
  };

  return (
    <div className="membership-request-progress-bar">
      <img src={`/icons/membership-request/introduce-${getIconSuffix(1, currentStage)}.svg`} alt="introduce" />
      <span className="line" />
      <img src={`/icons/membership-request/rules-${getIconSuffix(2, currentStage)}.svg`} alt="rules" />
      <span className="line" />
      <img src={`/icons/membership-request/contribution-${getIconSuffix(3, currentStage)}.svg`} alt="contribution" />
      <span className="line" />
      <img src={`/icons/membership-request/billing-${getIconSuffix(4, currentStage)}.svg`} alt="billing" />
      <span className="line" />
      <img src={`/icons/membership-request/payment-${getIconSuffix(5, currentStage)}.svg`} alt="payment" />
    </div>
  );
}
