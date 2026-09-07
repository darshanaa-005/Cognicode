import React, { useEffect, useState } from 'react';
import {
  User,
  FileText,
  Phone,
  Save,
  Shield,
  Users,
  Stethoscope
} from 'lucide-react';

export default function PatientProfile({
  profile,
  onSave
}) {
  const [form, setForm] = useState(profile);
  const [saved, setSaved] = useState(false);

  const caregiverType = form.caregiverType || 'family';
  const isProfessional = caregiverType === 'professional';

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value
    }));
    setSaved(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      return;
    }

    const result = onSave(form);
    if (result) {
      setSaved(true);
    }
  };

  return (
    <section className="patient-profile-card">
      <div className="patient-profile-header">
        <div className="patient-profile-heading">
          <div className="patient-profile-icon">
            <User size={25} />
          </div>

          <div>
            <h2>Patient Care Setup</h2>
            <p>Choose who is helping manage this patient's Cognicode profile.</p>
          </div>
        </div>

        <div className="patient-profile-private-badge">
          <Shield size={17} />
          Caregiver only
        </div>
      </div>

      <div className="patient-care-type-section">
        <span className="patient-care-type-label">
          Who is helping manage this profile?
        </span>

        <div className="patient-care-type-options">
          <button
            type="button"
            className={`patient-care-type-option ${
              caregiverType === 'family' ? 'active' : ''
            }`}
            onClick={() => updateField('caregiverType', 'family')}
          >
            <Users size={28} />
            <span className="patient-care-type-title">
              Family / Relative
            </span>
            <span className="patient-care-type-description">
              Son, daughter, spouse, sibling or another close relative
            </span>
          </button>

          <button
            type="button"
            className={`patient-care-type-option ${
              caregiverType === 'professional' ? 'active' : ''
            }`}
            onClick={() =>
              updateField('caregiverType', 'professional')
            }
          >
            <Stethoscope size={28} />
            <span className="patient-care-type-title">
              Professional Caregiver
            </span>
            <span className="patient-care-type-description">
              Nurse, healthcare worker or trained caregiver
            </span>
          </button>
        </div>

        <p className="patient-care-type-note">
          {isProfessional
            ? 'Detailed setup is enabled for professional care and monitoring.'
            : 'Simple setup for family-led care at home.'}
        </p>
      </div>

      <form
        className="patient-profile-form"
        onSubmit={handleSubmit}
      >
        <div className="patient-profile-grid">
          <label className="patient-profile-field">
            <span>Patient name *</span>
            <input
              type="text"
              value={form.name || ''}
              onChange={(event) =>
                updateField('name', event.target.value)
              }
              placeholder="Example: Maha"
              maxLength={60}
              required
            />
          </label>

          {isProfessional && (
            <label className="patient-profile-field">
              <span>Age</span>
              <input
                type="number"
                value={form.age || ''}
                onChange={(event) =>
                  updateField('age', event.target.value)
                }
                placeholder="Example: 72"
                min="1"
                max="120"
              />
            </label>
          )}
        </div>

        <label className="patient-profile-field patient-profile-full">
          <span>
            <FileText size={17} />
            Medical history / conditions
          </span>
          <textarea
            value={form.medicalHistory || ''}
            onChange={(event) =>
              updateField('medicalHistory', event.target.value)
            }
            placeholder="Example: Type 2 diabetes, hypertension"
            rows="3"
            maxLength={500}
          />
        </label>

        <div className="patient-profile-grid">
          <label className="patient-profile-field">
            <span>Allergies</span>
            <textarea
              value={form.allergies || ''}
              onChange={(event) =>
                updateField('allergies', event.target.value)
              }
              placeholder="Example: Penicillin"
              rows="3"
              maxLength={300}
            />
          </label>

          <label className="patient-profile-field">
            <span>Current medications</span>
            <textarea
              value={form.medications || ''}
              onChange={(event) =>
                updateField('medications', event.target.value)
              }
              placeholder="Example: Metformin, BP tablet"
              rows="3"
              maxLength={500}
            />
          </label>
        </div>

        <label className="patient-profile-field patient-profile-full">
          <span>Important care notes</span>
          <textarea
            value={form.careNotes || ''}
            onChange={(event) =>
              updateField('careNotes', event.target.value)
            }
            placeholder="Anything the caregiver should remember about the patient's daily care."
            rows="3"
            maxLength={500}
          />
        </label>

        {isProfessional && (
          <>
            <div className="patient-profile-section-label">
              <Phone size={18} />
              Emergency contact
            </div>

            <div className="patient-profile-grid">
              <label className="patient-profile-field">
                <span>Contact name</span>
                <input
                  type="text"
                  value={form.emergencyContactName || ''}
                  onChange={(event) =>
                    updateField(
                      'emergencyContactName',
                      event.target.value
                    )
                  }
                  placeholder="Example: Daughter"
                  maxLength={60}
                />
              </label>

              <label className="patient-profile-field">
                <span>Contact phone</span>
                <input
                  type="tel"
                  value={form.emergencyContactPhone || ''}
                  onChange={(event) =>
                    updateField(
                      'emergencyContactPhone',
                      event.target.value
                    )
                  }
                  placeholder="Example: 9876543210"
                  maxLength={30}
                />
              </label>
            </div>
          </>
        )}

        <div className="patient-profile-footer">
          <p>
            Prototype note: these details are stored locally in this browser.
          </p>

          <div className="patient-profile-save-area">
            {saved && (
              <span className="patient-profile-saved-message">
                Profile saved ✓
              </span>
            )}

            <button
              type="submit"
              className="patient-profile-save-btn"
            >
              <Save size={19} />
              Save Patient Profile
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
