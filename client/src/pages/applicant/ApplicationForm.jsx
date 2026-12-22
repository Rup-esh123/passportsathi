import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import API from '../../services/api';
import Button from '../../components/ui/Button';
import Input, { Select } from '../../components/ui/Input';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import {
  FileText,
  Save,
  ArrowRight,
  ArrowLeft,
  Check,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  User,
  MapPin,
  Users,
  Briefcase,
  BookOpen
} from 'lucide-react';

const STEPS = [
  { id: 1, title: 'Personal Details', label: '01 Personal', icon: User },
  { id: 2, title: 'Residential Address', label: '02 Address', icon: MapPin },
  { id: 3, title: 'Family & Employment', label: '03 Family & Work', icon: Users },
  { id: 4, title: 'Passport Preferences', label: '04 Passport', icon: BookOpen },
  { id: 5, title: 'Review & Submit', label: '05 Review', icon: CheckCircle2 }
];

const ApplicationForm = () => {
  const [searchParams] = useSearchParams();
  const appIdParam = searchParams.get('id');

  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [appDbId, setAppDbId] = useState(appIdParam || null);

  const [formData, setFormData] = useState({
    applicationType: 'NEW',
    personalDetails: {
      givenName: '',
      surname: '',
      dob: '',
      gender: 'MALE',
      placeOfBirth: '',
      maritalStatus: 'SINGLE',
      aadharNumber: ''
    },
    contactDetails: {
      email: '',
      phone: '',
      street: '',
      city: '',
      state: '',
      pincode: ''
    },
    familyDetails: {
      fatherName: '',
      motherName: '',
      spouseName: ''
    },
    employmentDetails: {
      employmentType: 'PRIVATE',
      organization: '',
      isGovernmentServant: false
    },
    passportDetails: {
      bookletType: '36_PAGES',
      validityType: '10_YEARS',
      previousPassportNo: '',
      issueDate: ''
    }
  });

  // Load existing application if editing draft
  useEffect(() => {
    if (appDbId) {
      const fetchApp = async () => {
        setLoading(true);
        try {
          const { data } = await API.get(`/applications/${appDbId}`);
          if (data.success && data.application) {
            const a = data.application;
            setFormData({
              applicationType: a.applicationType || 'NEW',
              personalDetails: {
                ...formData.personalDetails,
                ...a.personalDetails,
                dob: a.personalDetails?.dob ? a.personalDetails.dob.split('T')[0] : ''
              },
              contactDetails: { ...formData.contactDetails, ...a.contactDetails },
              familyDetails: { ...formData.familyDetails, ...a.familyDetails },
              employmentDetails: { ...formData.employmentDetails, ...a.employmentDetails },
              passportDetails: {
                ...formData.passportDetails,
                ...a.passportDetails,
                issueDate: a.passportDetails?.issueDate ? a.passportDetails.issueDate.split('T')[0] : ''
              }
            });
          }
        } catch (err) {
          console.error('Failed to load application:', err);
        } finally {
          setLoading(false);
        }
      };
      fetchApp();
    }
  }, [appDbId]);

  const handleNestedChange = (section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  // Draft Save Handler
  const saveDraft = async (quiet = false) => {
    setSaving(true);
    if (!quiet) setMessage({ type: '', text: '' });
    try {
      const payload = {
        id: appDbId,
        applicationType: formData.applicationType,
        personalDetails: formData.personalDetails,
        contactDetails: formData.contactDetails,
        familyDetails: formData.familyDetails,
        employmentDetails: formData.employmentDetails,
        passportDetails: formData.passportDetails
      };

      const { data } = await API.post('/applications/draft', payload);
      if (data.success) {
        setAppDbId(data.application._id);
        if (!quiet) {
          setMessage({ type: 'success', text: 'Application draft saved successfully!' });
        }
        return data.application._id;
      }
    } catch (err) {
      if (!quiet) {
        setMessage({
          type: 'error',
          text: err.response?.data?.message || 'Failed to save application draft.'
        });
      }
    } finally {
      setSaving(false);
    }
    return null;
  };

  const handleNextStep = async () => {
    // Auto-save draft quietly on step progress
    await saveDraft(true);
    setCurrentStep((prev) => Math.min(prev + 1, 5));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinalSubmit = async () => {
    setSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      // First ensure draft is saved
      const savedId = await saveDraft(true);
      const targetId = savedId || appDbId;

      if (!targetId) {
        setMessage({ type: 'error', text: 'Application draft could not be identified.' });
        return;
      }

      const { data } = await API.post(`/applications/${targetId}/submit`);
      if (data.success) {
        // Redirect directly to Document Upload page for this application
        navigate(`/documents?appId=${targetId}`);
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to submit application. Please verify all required fields.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full px-4 py-12 text-center text-sm text-muted-foreground">
        Loading application form...
      </div>
    );
  }

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <span className="text-xs font-semibold text-secondary uppercase tracking-wider">
            Applicant Portal
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl mt-0.5">
            Passport Application Form
          </h1>
          <p className="text-sm text-muted-foreground">
            Complete your passport details across 5 guided stages. Drafts are auto-saved.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => saveDraft(false)}
          loading={saving}
          className="shrink-0"
        >
          <Save className="size-4" /> Save Draft
        </Button>
      </div>

      {/* Stepper Navigation */}
      <div className="rounded-xl border border-border bg-card p-3 shadow-sm overflow-x-auto">
        <div className="flex items-center min-w-[580px] justify-between">
          {STEPS.map((step, idx) => {
            const isDone = currentStep > step.id;
            const isCurrent = currentStep === step.id;

            return (
              <React.Fragment key={step.id}>
                <button
                  type="button"
                  onClick={() => setCurrentStep(step.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    isCurrent
                      ? 'bg-navy text-navy-foreground font-semibold shadow-sm'
                      : isDone
                      ? 'text-foreground hover:bg-muted font-medium'
                      : 'text-muted-foreground hover:bg-muted/50'
                  }`}
                >
                  <span
                    className={`grid size-6 place-items-center rounded-full text-[11px] font-bold ${
                      isCurrent
                        ? 'bg-secondary text-white'
                        : isDone
                        ? 'bg-success-soft text-success'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {isDone ? <Check className="size-3.5 stroke-[2.5]" /> : step.id}
                  </span>
                  <span>{step.title}</span>
                </button>
                {idx < STEPS.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 ${
                      isDone ? 'bg-success' : 'bg-border'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Status Feedback Alerts */}
      {message.text && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-4 text-sm ${
            message.type === 'success'
              ? 'border-success/30 bg-success-soft text-success'
              : 'border-destructive/30 bg-destructive-soft text-destructive'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="size-4 shrink-0" />
          ) : (
            <AlertCircle className="size-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Form Content Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            Step {currentStep} — {STEPS[currentStep - 1].title}
          </CardTitle>
          <CardDescription>
            {currentStep === 1 && 'Provide applicant legal identity and personal information.'}
            {currentStep === 2 && 'Enter current residential address and verified contact details.'}
            {currentStep === 3 && 'Provide parentage, marital background, and employment details.'}
            {currentStep === 4 && 'Choose passport booklet size, validity options, and existing passport history.'}
            {currentStep === 5 && 'Verify all entered details carefully before final submission.'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          
          {/* STEP 1: Personal Details */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Application Type"
                  required
                  value={formData.applicationType}
                  onChange={(e) => setFormData({ ...formData, applicationType: e.target.value })}
                >
                  <option value="NEW">New Passport</option>
                  <option value="REISSUE">Re-issue of Passport</option>
                  <option value="TATKAL">Tatkal (Fast-Track)</option>
                </Select>

                <Select
                  label="Gender"
                  required
                  value={formData.personalDetails.gender}
                  onChange={(e) => handleNestedChange('personalDetails', 'gender', e.target.value)}
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </Select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Given Name (First & Middle)"
                  required
                  value={formData.personalDetails.givenName}
                  onChange={(e) => handleNestedChange('personalDetails', 'givenName', e.target.value)}
                  placeholder="Rahul"
                />

                <Input
                  label="Surname"
                  required
                  value={formData.personalDetails.surname}
                  onChange={(e) => handleNestedChange('personalDetails', 'surname', e.target.value)}
                  placeholder="Sharma"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  label="Date of Birth"
                  type="date"
                  required
                  value={formData.personalDetails.dob}
                  onChange={(e) => handleNestedChange('personalDetails', 'dob', e.target.value)}
                />

                <Input
                  label="Place of Birth"
                  required
                  value={formData.personalDetails.placeOfBirth}
                  onChange={(e) => handleNestedChange('personalDetails', 'placeOfBirth', e.target.value)}
                  placeholder="Kolkata, WB"
                />

                <Select
                  label="Marital Status"
                  required
                  value={formData.personalDetails.maritalStatus}
                  onChange={(e) => handleNestedChange('personalDetails', 'maritalStatus', e.target.value)}
                >
                  <option value="SINGLE">Single</option>
                  <option value="MARRIED">Married</option>
                  <option value="DIVORCED">Divorced</option>
                  <option value="WIDOWED">Widowed</option>
                </Select>
              </div>

              <Input
                label="Aadhaar Number (12 Digits)"
                required
                maxLength={12}
                value={formData.personalDetails.aadharNumber}
                onChange={(e) => handleNestedChange('personalDetails', 'aadharNumber', e.target.value.replace(/\D/g, ''))}
                placeholder="1234 5678 9012"
                helperText="Required for instant identity verification at Passport Seva Kendra."
              />
            </div>
          )}

          {/* STEP 2: Address & Contact */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Email Address"
                  type="email"
                  required
                  value={formData.contactDetails.email}
                  onChange={(e) => handleNestedChange('contactDetails', 'email', e.target.value)}
                  placeholder="rahul@example.com"
                />

                <Input
                  label="Phone Number"
                  type="tel"
                  required
                  value={formData.contactDetails.phone}
                  onChange={(e) => handleNestedChange('contactDetails', 'phone', e.target.value)}
                  placeholder="+91 9876543210"
                />
              </div>

              <Input
                label="Street / House No. / Locality"
                required
                value={formData.contactDetails.street}
                onChange={(e) => handleNestedChange('contactDetails', 'street', e.target.value)}
                placeholder="Flat 402, Greenfield Residency, Sector 5"
              />

              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  label="City / District"
                  required
                  value={formData.contactDetails.city}
                  onChange={(e) => handleNestedChange('contactDetails', 'city', e.target.value)}
                  placeholder="Kolkata"
                />

                <Input
                  label="State / Union Territory"
                  required
                  value={formData.contactDetails.state}
                  onChange={(e) => handleNestedChange('contactDetails', 'state', e.target.value)}
                  placeholder="West Bengal"
                />

                <Input
                  label="PIN Code"
                  required
                  maxLength={6}
                  value={formData.contactDetails.pincode}
                  onChange={(e) => handleNestedChange('contactDetails', 'pincode', e.target.value.replace(/\D/g, ''))}
                  placeholder="700091"
                />
              </div>
            </div>
          )}

          {/* STEP 3: Family & Employment */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Father's Full Name"
                  required
                  value={formData.familyDetails.fatherName}
                  onChange={(e) => handleNestedChange('familyDetails', 'fatherName', e.target.value)}
                  placeholder="Ramesh Sharma"
                />

                <Input
                  label="Mother's Full Name"
                  required
                  value={formData.familyDetails.motherName}
                  onChange={(e) => handleNestedChange('familyDetails', 'motherName', e.target.value)}
                  placeholder="Sunita Sharma"
                />
              </div>

              <Input
                label="Spouse's Full Name (Optional)"
                value={formData.familyDetails.spouseName}
                onChange={(e) => handleNestedChange('familyDetails', 'spouseName', e.target.value)}
                placeholder="Leave blank if not applicable"
              />

              <div className="grid gap-4 sm:grid-cols-2 pt-2">
                <Select
                  label="Employment Type"
                  required
                  value={formData.employmentDetails.employmentType}
                  onChange={(e) => handleNestedChange('employmentDetails', 'employmentType', e.target.value)}
                >
                  <option value="GOVERNMENT">Government Servant</option>
                  <option value="PRIVATE">Private Sector</option>
                  <option value="SELF_EMPLOYED">Self-Employed / Business</option>
                  <option value="STUDENT">Student</option>
                  <option value="UNEMPLOYED">Unemployed</option>
                  <option value="OTHER">Other</option>
                </Select>

                <Input
                  label="Employer / Organization Name"
                  value={formData.employmentDetails.organization}
                  onChange={(e) => handleNestedChange('employmentDetails', 'organization', e.target.value)}
                  placeholder="Company or Institution name"
                />
              </div>
            </div>
          )}

          {/* STEP 4: Passport Preferences */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Booklet Type"
                  required
                  value={formData.passportDetails.bookletType}
                  onChange={(e) => handleNestedChange('passportDetails', 'bookletType', e.target.value)}
                >
                  <option value="36_PAGES">36 Pages (Standard Traveler)</option>
                  <option value="60_PAGES">60 Pages (Frequent Traveler)</option>
                </Select>

                <Select
                  label="Validity Required"
                  required
                  value={formData.passportDetails.validityType}
                  onChange={(e) => handleNestedChange('passportDetails', 'validityType', e.target.value)}
                >
                  <option value="10_YEARS">10 Years (Adult)</option>
                  <option value="MINORS_UPTO_18">5 Years (Minor — Up to 18 years)</option>
                </Select>
              </div>

              {formData.applicationType === 'REISSUE' && (
                <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-border">
                  <Input
                    label="Previous Passport Number"
                    required
                    value={formData.passportDetails.previousPassportNo}
                    onChange={(e) => handleNestedChange('passportDetails', 'previousPassportNo', e.target.value.toUpperCase())}
                    placeholder="Z1234567"
                  />

                  <Input
                    label="Previous Issue Date"
                    type="date"
                    required
                    value={formData.passportDetails.issueDate}
                    onChange={(e) => handleNestedChange('passportDetails', 'issueDate', e.target.value)}
                  />
                </div>
              )}
            </div>
          )}

          {/* STEP 5: Review & Submit */}
          {currentStep === 5 && (
            <div className="space-y-6">
              
              {/* Personal Details Review Box */}
              <div className="rounded-lg border border-border p-4 bg-muted/20">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-border">
                  <h4 className="text-sm font-semibold text-foreground">1. Personal Information</h4>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="text-xs text-secondary hover:underline font-medium"
                  >
                    Edit
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-muted-foreground block">Application Type</span>
                    <p className="font-semibold text-foreground">{formData.applicationType}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Full Name</span>
                    <p className="font-semibold text-foreground">
                      {formData.personalDetails.givenName} {formData.personalDetails.surname}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Date of Birth</span>
                    <p className="font-semibold text-foreground">{formData.personalDetails.dob || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Gender</span>
                    <p className="font-semibold text-foreground">{formData.personalDetails.gender}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Aadhaar</span>
                    <p className="font-semibold text-foreground">{formData.personalDetails.aadharNumber || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Marital Status</span>
                    <p className="font-semibold text-foreground">{formData.personalDetails.maritalStatus}</p>
                  </div>
                </div>
              </div>

              {/* Address Review Box */}
              <div className="rounded-lg border border-border p-4 bg-muted/20">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-border">
                  <h4 className="text-sm font-semibold text-foreground">2. Address & Contact</h4>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="text-xs text-secondary hover:underline font-medium"
                  >
                    Edit
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-muted-foreground block">Email</span>
                    <p className="font-semibold text-foreground">{formData.contactDetails.email}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Phone</span>
                    <p className="font-semibold text-foreground">{formData.contactDetails.phone}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-muted-foreground block">Residential Address</span>
                    <p className="font-semibold text-foreground">
                      {formData.contactDetails.street}, {formData.contactDetails.city}, {formData.contactDetails.state} — {formData.contactDetails.pincode}
                    </p>
                  </div>
                </div>
              </div>

              {/* Passport Preferences Review Box */}
              <div className="rounded-lg border border-border p-4 bg-muted/20">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-border">
                  <h4 className="text-sm font-semibold text-foreground">3. Passport Booklet & Preferences</h4>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(4)}
                    className="text-xs text-secondary hover:underline font-medium"
                  >
                    Edit
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-muted-foreground block">Booklet Type</span>
                    <p className="font-semibold text-foreground">
                      {formData.passportDetails.bookletType.replace(/_/g, ' ')}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Validity</span>
                    <p className="font-semibold text-foreground">
                      {formData.passportDetails.validityType.replace(/_/g, ' ')}
                    </p>
                  </div>
                  {formData.applicationType === 'REISSUE' && (
                    <div>
                      <span className="text-muted-foreground block">Old Passport</span>
                      <p className="font-semibold text-foreground">
                        {formData.passportDetails.previousPassportNo || 'N/A'}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Declaration Checkbox */}
              <div className="rounded-lg border border-info/30 bg-info-soft/40 p-4 text-xs text-foreground space-y-2">
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    id="declaration"
                    required
                    defaultChecked
                    className="mt-0.5 rounded border-input text-secondary focus:ring-secondary"
                  />
                  <label htmlFor="declaration" className="leading-relaxed">
                    I solemnly declare that the information given above is correct to the best of my knowledge. I understand that submitting false declarations is punishable under the Passports Act.
                  </label>
                </div>
              </div>

            </div>
          )}

        </CardContent>

        {/* Step Navigation Buttons */}
        <div className="flex items-center justify-between p-5 sm:p-6 border-t border-border mt-4">
          <div>
            {currentStep > 1 && (
              <Button
                variant="outline"
                size="md"
                onClick={handlePrevStep}
              >
                <ArrowLeft className="size-4" /> Previous
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="md"
              onClick={() => saveDraft(false)}
              loading={saving}
            >
              <Save className="size-4" /> Save Draft
            </Button>

            {currentStep < 5 ? (
              <Button
                variant="primary"
                size="md"
                onClick={handleNextStep}
              >
                Continue <ArrowRight className="size-4" />
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="md"
                onClick={handleFinalSubmit}
                loading={submitting}
              >
                Submit & Proceed to Documents <ArrowRight className="size-4" />
              </Button>
            )}
          </div>
        </div>

      </Card>

    </div>
  );
};

export default ApplicationForm;
