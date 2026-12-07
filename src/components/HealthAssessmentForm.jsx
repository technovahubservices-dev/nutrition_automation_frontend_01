import { useMemo, useRef, useState } from "react";
import { assessmentSections } from "../forms/healthAssessment";
import AppIcon from "./AppIcon";
import "./HealthAssessmentForm.css";

export default function HealthAssessmentForm({ patientName, value, onChange, submitLabel = "Save Assessment", isSubmitting = false }) {
  const [step, setStep] = useState(0);
  const [validationMessage, setValidationMessage] = useState("");
  const sectionRef = useRef(null);
  const section = assessmentSections[step];
  const visibleFields = useMemo(() => section.fields.filter((field) => !field.when || field.when(value)), [section, value]);

  function renderField(field) {
    const id = `health-assessment-${field.name}`;
    const current = value[field.name];
    const controlProps = { id, name: field.name, value: current ?? "", onChange: (event) => onChange(field.name, event.target.value) };

    return <div className="health-assessment-field" key={field.name}>
      {field.type === "yesNo" ? <fieldset className="health-assessment-choice">
        <legend>{field.label}</legend>
        {[{ label: "Yes", answer: true }, { label: "No", answer: false }].map(({ label, answer }) => <label key={label}><input type="radio" name={field.name} value={String(answer)} checked={current === answer} onChange={() => onChange(field.name, answer)} />{label}</label>)}
      </fieldset> : <>
        <label htmlFor={id}>{field.label}</label>
        {field.type === "textarea" ? <textarea {...controlProps} rows={3} /> : field.type === "select" ? <select {...controlProps}><option value="">Select an answer</option>{field.options.map((option) => <option key={option} value={option}>{option}</option>)}</select> : <input {...controlProps} type={field.type} min={field.min} max={field.max} step={field.step} />}
      </>}
    </div>;
  }

  function goNext() {
    const invalid = [...(sectionRef.current?.querySelectorAll("input, select, textarea") || [])].find((field) => !field.checkValidity());
    if (invalid) {
      invalid.reportValidity();
      setValidationMessage("Please correct the highlighted field before continuing.");
      return;
    }
    setValidationMessage("");
    setStep((current) => Math.min(current + 1, assessmentSections.length - 1));
  }

  function goPrevious() {
    setValidationMessage("");
    setStep((current) => Math.max(current - 1, 0));
  }

  return <section className="health-assessment-form" aria-label="Health and Medical Questionnaire">
    <header className="health-assessment-intro">
      <div><p className="health-assessment-eyebrow">HEALTH NOOK</p><h3>Health and Medical Questionnaire</h3><p className="health-assessment-progress">Section {step + 1} of {assessmentSections.length}</p></div>
      <p>Complete what you know now. Unanswered fields can be filled in later.</p>
    </header>
    <div className="health-assessment-progress-track" role="progressbar" aria-valuemin="1" aria-valuemax={assessmentSections.length} aria-valuenow={step + 1} aria-label={`Section ${step + 1} of ${assessmentSections.length}`}><span style={{ width: `${((step + 1) / assessmentSections.length) * 100}%` }} /></div>
    <div className="health-assessment-step-card" ref={sectionRef}>
      <div className="health-assessment-step-heading"><div><span className="health-assessment-step-number">0{step + 1}</span><h4>{section.title}</h4></div><span className="health-assessment-complete">{step === 0 ? "Current section" : `${step} completed`}</span></div>
      <div className="health-assessment-grid">
        {step === 0 && <div className="health-assessment-field health-assessment-patient-name"><span className="health-assessment-field-label">Name</span><strong>{patientName || "Patient name entered above"}</strong></div>}
        {visibleFields.map(renderField)}
      </div>
    </div>
    {validationMessage && <p className="health-assessment-validation" role="alert">{validationMessage}</p>}
    <div className="health-assessment-navigation">
      <button type="button" className="secondary-button" onClick={goPrevious} disabled={step === 0 || isSubmitting}><AppIcon name="chevron" /> Previous</button>
      {step < assessmentSections.length - 1 ? <button type="button" className="primary-button" onClick={goNext} disabled={isSubmitting}>Next <AppIcon name="chevron" /></button> : <button type="submit" className="primary-button" disabled={isSubmitting}>{isSubmitting ? "Saving..." : submitLabel}</button>}
    </div>
  </section>;
}
