const PATIENT_PROFILE_KEY = 'cognicode_patient_profile';

const DEFAULT_PATIENT_PROFILE = {
  name: '',
  age: '',
  medicalHistory: '',
  allergies: '',
  medications: '',
  careNotes: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
  caregiverType: 'family'
};

export const getPatientProfile = () => {
  try {
    const stored = localStorage.getItem(PATIENT_PROFILE_KEY);

    if (!stored) {
      return { ...DEFAULT_PATIENT_PROFILE };
    }

    const parsed = JSON.parse(stored);

    return {
      ...DEFAULT_PATIENT_PROFILE,
      ...parsed
    };
  } catch (error) {
    console.error('Failed to load patient profile:', error);

    return { ...DEFAULT_PATIENT_PROFILE };
  }
};

export const savePatientProfile = (profile) => {
  try {
    const updatedProfile = {
      ...DEFAULT_PATIENT_PROFILE,
      ...profile,

      name: String(profile?.name || '').trim(),
      age: String(profile?.age || '').trim(),
      medicalHistory: String(
        profile?.medicalHistory || ''
      ).trim(),
      allergies: String(
        profile?.allergies || ''
      ).trim(),
      medications: String(
        profile?.medications || ''
      ).trim(),
      careNotes: String(
        profile?.careNotes || ''
      ).trim(),
      emergencyContactName: String(
        profile?.emergencyContactName || ''
      ).trim(),
      emergencyContactPhone: String(
        profile?.emergencyContactPhone || ''
      ).trim(),

      caregiverType:
        profile?.caregiverType === 'professional'
          ? 'professional'
          : 'family'
    };

    localStorage.setItem(
      PATIENT_PROFILE_KEY,
      JSON.stringify(updatedProfile)
    );

    return updatedProfile;
  } catch (error) {
    console.error(
      'Failed to save patient profile:',
      error
    );

    return null;
  }
};

export const clearPatientProfile = () => {
  try {
    localStorage.removeItem(PATIENT_PROFILE_KEY);
    return true;
  } catch (error) {
    console.error(
      'Failed to clear patient profile:',
      error
    );

    return false;
  }
};