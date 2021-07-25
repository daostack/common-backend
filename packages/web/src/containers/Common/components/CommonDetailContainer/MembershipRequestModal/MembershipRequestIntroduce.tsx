import React, { useState } from "react";
import "./index.scss";
import { IStageProps } from "./MembershipRequestModal";

export default function MembershipRequestIntroduce(props: IStageProps) {
  const [intro, setIntro] = useState("");
  const [notes, setNotes] = useState("");

  return (
    <div className="membership-request-content membership-request-introduce">
      <div className="sub-title">Introduce Yourself</div>
      <div className="sub-text">Let the Common members learn more about you and how you relate to the cause.</div>
      <label>Intro</label>
      <textarea
        value={intro}
        onChange={(e) => setIntro(e.target.value)}
        placeholder="Let the Common members learn more about you and how you relate to the cause."
      />
      <label>Notes</label>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Why do you want to join this Common?"
      />
      <button onClick={() => props.setStage(2)} className="button-blue" disabled={!intro || !notes}>
        Continue
      </button>
    </div>
  );
}
