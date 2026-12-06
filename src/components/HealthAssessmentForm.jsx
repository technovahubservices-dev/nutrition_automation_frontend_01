import { assessmentSections } from "../forms/healthAssessment";
import "./HealthAssessmentForm.css";

export default function HealthAssessmentForm({ patientName, value, onChange }) {
  function renderField(field) {
    if (field.when && !field.when(value)) return null;

    const id = `health-assessment-${field.name}`;
    const current = value[field.name];
    const controlProps = {
      id,
      name: field.name,
      value: current ?? "",
      onChange: (event) => onChange(field.name, event.target.value),
    };

    return (
      <div className="health-assessment-field" key={field.name}>
        {field.type === "yesNo" ? (
          <fieldset className="health-assessment-choice">
            <legend>{field.label}</legend>
            {[{ label: "Yes", answer: true }, { label: "No", answer: false }].map(({ label, answer }) => (
              <label key={label}>
                <input
                  type="radio"
                  name={field.name}
                  value={String(answer)}
                  checked={current === answer}
                  onChange={() => onChange(field.name, answer)}
                />
                {label}
              </label>
            ))}
          </fieldset>
        ) : (
          <>
            <label htmlFor={id}>{field.label}</label>
            {field.type === "textarea" ? (
              <textarea {...controlProps} rows={3} />
            ) : field.type === "select" ? (
              <select {...controlProps}>
                <option value="">Select an answer</option>
                {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            ) : (
              <input
                {...controlProps}
                type={field.type}
                min={field.min}
                max={field.max}
                step={field.step}
              />
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <section className="health-assessment-form" aria-label="Health and Medical Questionnaire">
      <header className="health-assessment-intro">
        <div>
          <p className="health-assessment-eyebrow">HEALTH NOOK</p>
          <h3>Health and Medical Questionnaire</h3>
        </div>
        <p>Complete what you know now. Unanswered fields can be filled in later.</p>
      </header>

      {assessmentSections.map((section, index) => (
        <details className="health-assessment-section" key={section.title} open={index === 0}>
          <summary>{section.title}<span aria-hidden="true">+</span></summary>
          <div className="health-assessment-grid">
            {index === 0 && (
              <div className="health-assessment-field health-assessment-patient-name">
                <span className="health-assessment-field-label">Name</span>
                <strong>{patientName || "Patient name entered above"}</strong>
              </div>
            )}
            {section.fields.map(renderField)}
          </div>
        </details>
      ))}
    </section>
  );
}
