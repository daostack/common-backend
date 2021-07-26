import React, { useState } from "react";
import { COUNTRIES } from "../../../../../shared/assets/countries";
import "./index.scss";
import { IStageProps } from "./MembershipRequestModal";

export default function MembershipRequestBilling(props: IStageProps) {
  const [fullname, setFullname] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [district, setDistrict] = useState("");
  const [adderss, setAddress] = useState("");
  const [postal, setPostal] = useState("");

  const countries = COUNTRIES.map((country) => (
    <option key={country.code}>{`${country.name} ${country.emoji}`}</option>
  ));

  return (
    <div className="membership-request-content membership-request-billing">
      <div className="sub-title">Billing Details</div>
      <div className="sub-text">You are contributing $25 (monthly) to this Common</div>
      <div className="inputs-wrapper">
        <div className="inputs-group">
          <label>Fullname</label>
          <input type="text" value={fullname} onChange={(e) => setFullname(e.target.value)} />
          <label>Country</label>
          <select value={country} onChange={(e) => setCountry(e.target.value)}>
            <option disabled>--- select country ---</option>
            {countries}
          </select>
          <label>Adderss</label>
          <input type="text" value={adderss} onChange={(e) => setAddress(e.target.value)} />
        </div>
        <div className="inputs-group">
          <label>City</label>
          <input type="text" value={city} onChange={(e) => setCity(e.target.value)} />
          <label>District</label>
          <input type="text" value={district} onChange={(e) => setDistrict(e.target.value)} />
          <label>Postal Code</label>
          <input type="text" value={postal} onChange={(e) => setPostal(e.target.value)} />
        </div>
      </div>
      <button
        disabled={!fullname || !city || !country || !district || !adderss || !postal}
        className="button-blue"
        onClick={() => props.setStage(5)}
      >
        Continue to payment
      </button>
    </div>
  );
}
