import { useState } from "react";
import { Link } from "react-router-dom";
import "../App.css";
import { registerUser } from "../services/api";

function Register() {
  const [currentStep, setCurrentStep] = useState(1);

  const [formData, setFormData] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    age: "",
    gender: "",
    dateOfBirth: "",
    mobileNumber: "",
    alternateContactNumber: "",
    email: "",
    // password: "",
    // confirmPassword: "",

    houseNumber: "",
    street: "",
    area: "",
    landmark: "",
    city: "",
    state: "",
    pinCode: "",
    country: "India",

    governmentIdType: "",
  });

  const [idDocument, setIdDocument] = useState(null);

  const [declarationAccepted, setDeclarationAccepted] =
    useState(false);

  const [registrationComplete, setRegistrationComplete] =
    useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  /* =========================================
     STEP 1 - PERSONAL DETAILS
  ========================================= */

  const handlePersonalNext = (event) => {
    event.preventDefault();

    const namePattern = /^[A-Za-z ]{2,}$/;

    if (!namePattern.test(formData.firstName.trim())) {
      alert("Please enter a valid first name.");
      return;
    }

    if (!namePattern.test(formData.lastName.trim())) {
      alert("Please enter a valid last name.");
      return;
    }

    const ageValue = Number(formData.age);

    if (!formData.age || !Number.isInteger(ageValue) || ageValue < 13 || ageValue > 120) {
      alert("Please enter a valid age.");
      return;
    }

    if (!formData.gender) {
      alert("Please select your gender.");
      return;
    }

    if (!formData.dateOfBirth) {
      alert("Please enter your date of birth.");
      return;
    }

    const dob = new Date(formData.dateOfBirth);
    const today = new Date();

    if (Number.isNaN(dob.getTime())) {
      alert("Please enter a valid date of birth.");
      return;
    }

    if (dob > today) {
      alert("Date of birth cannot be in the future.");
      return;
    }

    let calculatedAge = today.getFullYear() - dob.getFullYear();
    const hasHadBirthdayThisYear =
      today.getMonth() > dob.getMonth() ||
      (today.getMonth() === dob.getMonth() && today.getDate() >= dob.getDate());
    if (!hasHadBirthdayThisYear) {
      calculatedAge -= 1;
    }

    if (calculatedAge < 13 || calculatedAge > 120) {
      alert("Date of birth indicates an age outside the allowed 13–120 range.");
      return;
    }

    if (calculatedAge !== ageValue) {
      alert("Date of birth does not match the age entered. Please check both fields.");
      return;
    }

    const mobilePattern = /^[6-9][0-9]{9}$/;

    if (!mobilePattern.test(formData.mobileNumber)) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (
      formData.alternateContactNumber &&
      !mobilePattern.test(formData.alternateContactNumber)
    ) {
      alert("Please enter a valid 10-digit alternate contact number.");
      return;
    }

    setCurrentStep(2);
  };

  /* =========================================
     STEP 2 - ADDRESS
  ========================================= */

  const handleAddressNext = (event) => {
    event.preventDefault();

    if (
      !formData.houseNumber.trim() ||
      !formData.street.trim() ||
      !formData.area.trim() ||
      !formData.city.trim() ||
      !formData.state.trim()
    ) {
      alert("Please complete all address details.");
      return;
    }

    if (formData.country === "India") {
      const pinCodePattern = /^[1-9][0-9]{5}$/;

      if (!pinCodePattern.test(formData.pinCode)) {
        alert("Please enter a valid 6-digit PIN code.");
        return;
      }
    }

    setCurrentStep(3);
  };

  /* =========================================
     PREVIOUS BUTTONS
  ========================================= */

  const handleBackToPersonal = () => {
    setCurrentStep(1);
  };

  const handleBackToAddress = () => {
    setCurrentStep(2);
  };

  /* =========================================
     FILE VALIDATION
  ========================================= */

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (!file) {
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Please upload only JPG, JPEG, PNG or PDF files.");

      event.target.value = "";
      setIdDocument(null);
      return;
    }

    const maximumSize = 5 * 1024 * 1024;

    if (file.size > maximumSize) {
      alert("File size must be less than 5 MB.");

      event.target.value = "";
      setIdDocument(null);
      return;
    }

    setIdDocument(file);
  };

  /* =========================================
     FINAL SUBMISSION - STEP 3
  ========================================= */

  const handleSubmitRegistration = async (event) => {
    event.preventDefault();

    if (!formData.governmentIdType) {
      alert("Please select a Government ID type.");
      return;
    }

    if (!idDocument) {
      alert("Please upload your Government ID document.");
      return;
    }

    if (!declarationAccepted) {
      alert("Please accept the declaration before submitting.");
      return;
    }

    setSubmitError("");
    setIsSubmitting(true);

    try {
      const payload = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        if (key === "confirmPassword") return;
        if (value !== null && value !== undefined) {
          payload.append(key, value);
        }
      });

      payload.append("document", idDocument);

      await registerUser(payload);

      setRegistrationComplete(true);
    } catch (error) {
      setSubmitError(
        error.message ||
        "We couldn't submit your registration. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="registration-page">

      {/* ================= LEFT SIDE ================= */}

      <div className="registration-left">

        <Link to="/" className="registration-logo">
          <span>🌿</span>

          <div>
            <strong>CarbonTrack</strong>
            <small>Carbon Footprint Monitoring</small>
          </div>
        </Link>

        <div className="registration-left-content">

          <p className="registration-small-title">
            JOIN THE MOVEMENT
          </p>

          <h1>
            Your journey towards a
            <span> greener future </span>
            starts here.
          </h1>

          <p>
            Create your CarbonTrack account to understand
            your environmental impact and develop more
            sustainable habits.
          </p>

          <div className="registration-benefits">

            <div>
              <span>✓</span>
              Track your everyday activities
            </div>

            <div>
              <span>✓</span>
              Understand your carbon footprint
            </div>

            <div>
              <span>✓</span>
              Receive sustainability insights
            </div>

          </div>

        </div>

        <p className="registration-left-footer">
          Small choices. Meaningful impact.
        </p>

      </div>

      {/* ================= RIGHT SIDE ================= */}

      <div className="registration-right">

        <div className="registration-form-wrapper">

          {registrationComplete ? (

            /* ================= SUCCESS ================= */

            <div className="registration-success">

              <div className="registration-success-icon">
                ✓
              </div>

              <p className="registration-step-text">
                REGISTRATION SUBMITTED
              </p>

              <h2>Registration Successful!</h2>

              <p>
                Your CarbonTrack registration has been
                submitted successfully.
              </p>

              <p className="registration-success-info">
                Your account will become available after
                administrator verification and approval.
              </p>

              <Link
                to="/"
                className="registration-next-btn registration-home-button"
              >
                Return to Home
              </Link>

            </div>

          ) : (

            <>
              {/* ================= HEADING ================= */}

              <div className="registration-heading">

                <p className="registration-step-text">
                  ACCOUNT REGISTRATION
                </p>

                <h2>Create Your Account</h2>

                <p>
                  Complete the following steps to submit
                  your CarbonTrack registration.
                </p>

              </div>

              {/* ================= 3-STEP PROGRESS ================= */}

              <div className="registration-progress">

                <div
                  className={`progress-step ${currentStep >= 1 ? "active" : ""
                    }`}
                >
                  <div className="step-circle">
                    {currentStep > 1 ? "✓" : "1"}
                  </div>

                  <span>Personal</span>
                </div>

                <div className="step-line"></div>

                <div
                  className={`progress-step ${currentStep >= 2 ? "active" : ""
                    }`}
                >
                  <div className="step-circle">
                    {currentStep > 2 ? "✓" : "2"}
                  </div>

                  <span>Address</span>
                </div>

                <div className="step-line"></div>

                <div
                  className={`progress-step ${currentStep >= 3 ? "active" : ""
                    }`}
                >
                  <div className="step-circle">
                    3
                  </div>

                  <span>ID Details</span>
                </div>

              </div>

              {/* =================================================
                  STEP 1 - PERSONAL DETAILS
              ================================================= */}

              {currentStep === 1 && (

                <form onSubmit={handlePersonalNext}>

                  <div className="registration-section-title">

                    <div>
                      <span>01</span>
                    </div>

                    <div>
                      <h3>Personal Details</h3>
                      <p>
                        Enter your basic account information.
                      </p>
                    </div>

                  </div>

                  {/* FIRST + MIDDLE + LAST NAME */}

                  <div className="registration-form-row">

                    <div className="registration-form-group">

                      <label htmlFor="firstName">
                        First Name <span>*</span>
                      </label>

                      <input
                        id="firstName"
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        placeholder="Enter first name"
                        required
                      />

                    </div>

                    <div className="registration-form-group">

                      <label htmlFor="middleName">
                        Middle Name
                      </label>

                      <input
                        id="middleName"
                        type="text"
                        name="middleName"
                        value={formData.middleName}
                        onChange={handleChange}
                        placeholder="Enter middle name"
                      />

                    </div>

                  </div>

                  <div className="registration-form-row">

                    <div className="registration-form-group">

                      <label htmlFor="lastName">
                        Last Name <span>*</span>
                      </label>

                      <input
                        id="lastName"
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        placeholder="Enter last name"
                        required
                      />

                    </div>

                    <div className="registration-form-group">

                      <label htmlFor="dateOfBirth">
                        Date of Birth <span>*</span>
                      </label>

                      <input
                        id="dateOfBirth"
                        type="date"
                        name="dateOfBirth"
                        value={formData.dateOfBirth}
                        onChange={handleChange}
                        max={new Date().toISOString().split("T")[0]}
                        required
                      />

                    </div>

                  </div>

                  {/* AGE + GENDER */}

                  <div className="registration-form-row">

                    <div className="registration-form-group">

                      <label htmlFor="age">
                        Age <span>*</span>
                      </label>

                      <input
                        id="age"
                        type="number"
                        name="age"
                        min="13"
                        max="120"
                        value={formData.age}
                        onChange={handleChange}
                        placeholder="Enter age"
                        required
                      />

                    </div>

                    <div className="registration-form-group">

                      <label htmlFor="gender">
                        Gender <span>*</span>
                      </label>

                      <select
                        id="gender"
                        name="gender"
                        value={formData.gender}
                        onChange={handleChange}
                        required
                      >

                        <option value="">
                          Select gender
                        </option>

                        <option value="MALE">
                          Male
                        </option>

                        <option value="FEMALE">
                          Female
                        </option>

                        <option value="OTHER">
                          Other
                        </option>

                      </select>

                    </div>

                  </div>

                  {/* EMAIL + MOBILE - SAME ROW */}

                  <div className="registration-form-row">

                    <div className="registration-form-group">

                      <label htmlFor="email">
                        Email Address <span>*</span>
                      </label>

                      <input
                        id="email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="example@email.com"
                        required
                      />

                    </div>

                    <div className="registration-form-group">

                      <label htmlFor="mobileNumber">
                        Mobile Number <span>*</span>
                      </label>

                      <input
                        id="mobileNumber"
                        type="tel"
                        name="mobileNumber"
                        value={formData.mobileNumber}
                        onChange={handleChange}
                        placeholder="Enter 10-digit mobile number"
                        maxLength="10"
                        required
                      />

                    </div>

                  </div>

                  {/* ALTERNATE CONTACT NUMBER */}

                  <div className="registration-form-row">

                    <div className="registration-form-group">

                      <label htmlFor="alternateContactNumber">
                        Alternate Contact Number
                      </label>

                      <input
                        id="alternateContactNumber"
                        type="tel"
                        name="alternateContactNumber"
                        value={formData.alternateContactNumber}
                        onChange={handleChange}
                        placeholder="Enter alternate 10-digit number (optional)"
                        maxLength="10"
                      />

                    </div>

                  </div>



                  <div className="registration-form-actions">

                    <Link
                      to="/"
                      className="registration-back-home"
                    >
                      ← Back to Home
                    </Link>

                    <button
                      type="submit"
                      className="registration-next-btn"
                    >
                      Continue to Address
                      <span>→</span>
                    </button>

                  </div>

                </form>

              )}

              {/* =================================================
                  STEP 2 - ADDRESS
              ================================================= */}

              {currentStep === 2 && (

                <form onSubmit={handleAddressNext}>

                  <div className="registration-section-title">

                    <div>
                      <span>02</span>
                    </div>

                    <div>
                      <h3>Address Details</h3>

                      <p>
                        Enter your current residential address.
                      </p>
                    </div>

                  </div>

                  <div className="registration-form-row">

                    <div className="registration-form-group">

                      <label htmlFor="houseNumber">
                        House/Flat Number <span>*</span>
                      </label>

                      <input
                        id="houseNumber"
                        type="text"
                        name="houseNumber"
                        value={formData.houseNumber}
                        onChange={handleChange}
                        placeholder="House / Flat number"
                        required
                      />

                    </div>

                    <div className="registration-form-group">

                      <label htmlFor="street">
                        Street <span>*</span>
                      </label>

                      <input
                        id="street"
                        type="text"
                        name="street"
                        value={formData.street}
                        onChange={handleChange}
                        placeholder="Enter street"
                        required
                      />

                    </div>

                  </div>

                  <div className="registration-form-row">

                    <div className="registration-form-group">

                      <label htmlFor="area">
                        Area <span>*</span>
                      </label>

                      <input
                        id="area"
                        type="text"
                        name="area"
                        value={formData.area}
                        onChange={handleChange}
                        placeholder="Enter area"
                        required
                      />

                    </div>

                    <div className="registration-form-group">

                      <label htmlFor="landmark">
                        Landmark
                      </label>

                      <input
                        id="landmark"
                        type="text"
                        name="landmark"
                        value={formData.landmark}
                        onChange={handleChange}
                        placeholder="Nearby landmark (optional)"
                      />

                    </div>

                  </div>

                  <div className="registration-form-row">

                    <div className="registration-form-group">

                      <label htmlFor="city">
                        City <span>*</span>
                      </label>

                      <input
                        id="city"
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        placeholder="Enter city"
                        required
                      />

                    </div>

                    <div className="registration-form-group">

                      <label htmlFor="state">
                        State <span>*</span>
                      </label>

                      <input
                        id="state"
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleChange}
                        placeholder="Enter state"
                        required
                      />

                    </div>

                  </div>

                  <div className="registration-form-row">

                    <div className="registration-form-group">

                      <label htmlFor="pinCode">
                        PIN Code <span>*</span>
                      </label>

                      <input
                        id="pinCode"
                        type="text"
                        name="pinCode"
                        value={formData.pinCode}
                        onChange={handleChange}
                        placeholder="6-digit PIN code"
                        maxLength="6"
                        required
                      />

                    </div>

                    <div className="registration-form-group">

                      <label htmlFor="country">
                        Country <span>*</span>
                      </label>

                      <select
                        id="country"
                        name="country"
                        value={formData.country}
                        onChange={handleChange}
                        required
                      >

                        <option value="India">
                          India
                        </option>

                        <option value="Other">
                          Other
                        </option>

                      </select>

                    </div>

                  </div>

                  <div className="registration-form-actions">

                    <button
                      type="button"
                      className="registration-back-home"
                      onClick={handleBackToPersonal}
                    >
                      ← Previous
                    </button>

                    <button
                      type="submit"
                      className="registration-next-btn"
                    >
                      Continue to ID Details
                      <span>→</span>
                    </button>

                  </div>

                </form>

              )}

              {/* =================================================
                  STEP 3 - ID DETAILS + DOCUMENT UPLOAD
              ================================================= */}

              {currentStep === 3 && (

                <form onSubmit={handleSubmitRegistration}>

                  <div className="registration-section-title">

                    <div>
                      <span>03</span>
                    </div>

                    <div>
                      <h3>Government ID Details</h3>

                      <p>
                        Select and upload your government-issued
                        identification document.
                      </p>
                    </div>

                  </div>

                  {/* ID TYPE */}

                  <div className="registration-form-group">

                    <label htmlFor="governmentIdType">
                      Government ID Type <span>*</span>
                    </label>

                    <select
                      id="governmentIdType"
                      name="governmentIdType"
                      value={formData.governmentIdType}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Government ID</option>
                      <option value="AADHAAR_CARD">Aadhaar Card</option>
                      <option value="PAN_CARD">PAN Card</option>
                      <option value="PASSPORT">Passport</option>
                      <option value="DRIVING_LICENSE">Driving License</option>
                      <option value="VOTER_ID">Voter ID</option>
                    </select>
                  </div>

                  
                  {/* DOCUMENT UPLOAD */}

                  <div className="registration-form-group">

                    <label htmlFor="idDocument">
                      Government ID Document
                      <span> *</span>
                    </label>

                    <div className="document-upload-box">

                      <div className="upload-icon">
                        ↑
                      </div>

                      <h4>
                        Upload identification document
                      </h4>

                      <p>
                        JPG, JPEG, PNG or PDF
                      </p>

                      <p>
                        Maximum size: 5 MB
                      </p>

                      <label
                        htmlFor="idDocument"
                        className="choose-file-button"
                      >
                        Choose File
                      </label>

                      <input
                        id="idDocument"
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf"
                        onChange={handleFileChange}
                        className="document-file-input"
                      />

                    </div>

                  </div>

                  {/* SELECTED FILE */}

                  {idDocument && (

                    <div className="selected-file-box">

                      <div className="selected-file-icon">
                        ✓
                      </div>

                      <div>

                        <strong>
                          {idDocument.name}
                        </strong>

                        <p>
                          {(
                            idDocument.size /
                            1024 /
                            1024
                          ).toFixed(2)}{" "}
                          MB
                        </p>

                      </div>

                    </div>

                  )}

                  {/* DECLARATION */}

                  <label className="registration-declaration">

                    <input
                      type="checkbox"
                      checked={declarationAccepted}
                      onChange={(event) =>
                        setDeclarationAccepted(
                          event.target.checked
                        )
                      }
                    />

                    <span>
                      I confirm that the information and
                      document provided are correct and
                      belong to me.
                    </span>

                  </label>

                  {submitError && (
                    <p
                      style={{
                        color: "#b91c1c",
                        background: "#fef2f2",
                        border: "1px solid #fecaca",
                        borderRadius: "10px",
                        padding: "12px 16px",
                        fontSize: "14px",
                        marginBottom: "18px",
                      }}
                    >
                      {submitError}
                    </p>
                  )}

                  <div className="registration-form-actions">

                    <button
                      type="button"
                      className="registration-back-home"
                      onClick={handleBackToAddress}
                    >
                      ← Previous
                    </button>

                    <button
                      type="submit"
                      className="registration-next-btn"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Submitting…" : "Submit Registration"}
                      <span>✓</span>
                    </button>

                  </div>

                </form>

              )}

            </>

          )}

        </div>

      </div>

    </div>
  );
}

export default Register;