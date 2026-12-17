
import { useEffect, useRef, useState } from "react";
import {
  Building2,
  UserRound,
  Globe,
  MapPin,
  Mail,
  Phone,
  BriefcaseBusiness,
  Save,
  Camera,
  Settings,
  ShieldCheck,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Bell,
  ImagePlus,
} from "lucide-react";
import api from "../api/axios";

const initialFormData = {
  recruiterName: "",
  recruiterEmail: "",
  recruiterPhone: "",
  designation: "HR Manager",
  companyName: "",
  website: "",
  industry: "",
  companySize: "11-50 Employees",
  location: "",
  description: "",
};

const initialPreferences = {
  emailNotifications: true,
  applicationUpdates: true,
  weeklyAnalytics: true,
};

export default function RecruiterSettings() {
  const [activeTab, setActiveTab] = useState("company");
  const [formData, setFormData] = useState(initialFormData);
  const [preferences, setPreferences] = useState(initialPreferences);
  const [companyLogo, setCompanyLogo] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const logoInputRef = useRef(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/profile");
      const user = data.user;

      if (!user) {
        throw new Error("Unable to load recruiter profile.");
      }

      const recruiter = user.recruiterProfile || {};

      setFormData({
        recruiterName: user.name || "",
        recruiterEmail: user.email || "",
        recruiterPhone: user.phone || "",
        designation: recruiter.designation || "HR Manager",
        companyName: recruiter.companyName || "",
        website: recruiter.website || "",
        industry: recruiter.industry || "",
        companySize: recruiter.companySize || "11-50 Employees",
        location: recruiter.location || "",
        description: recruiter.description || "",
      });

      setCompanyLogo(recruiter.companyLogo || "");

      setPreferences({
        ...initialPreferences,
        ...(user.notificationPreferences || {}),
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load settings."
      );
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    setSuccess("");
  };

  const updatePreference = (field, value) => {
    setPreferences((prev) => ({
      ...prev,
      [field]: value,
    }));
    setSuccess("");
  };

  const handleLogoSelection = async (event) => {
    const file = event.target.files?.[0];

    // Allow selecting the same file again later.
    event.target.value = "";

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG, and WEBP images are allowed.");
      setSuccess("");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Company logo must be smaller than 5 MB.");
      setSuccess("");
      return;
    }

    try {
      setUploadingLogo(true);
      setError("");
      setSuccess("");

      const formData = new FormData();
      formData.append("companyLogo", file);

      const { data } = await api.post(
        "/profile/upload-company-logo",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (!data.success) {
        throw new Error(data.message || "Unable to upload company logo.");
      }

      const savedLogo =
        data.companyLogo ||
        data.user?.recruiterProfile?.companyLogo ||
        "";

      setCompanyLogo(savedLogo);
      setSuccess(data.message || "Company logo uploaded successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Company logo upload failed."
      );
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      let payload = {};

      if (activeTab === "company") {
        if (!formData.companyName.trim()) {
          setError("Please enter your company name.");
          return;
        }

        payload = {
          recruiterProfile: {
            companyName: formData.companyName.trim(),
            industry: formData.industry.trim(),
            website: formData.website.trim(),
            companySize: formData.companySize,
            location: formData.location.trim(),
            description: formData.description.trim(),
          },
        };
      }

      if (activeTab === "personal") {
        if (!formData.recruiterName.trim()) {
          setError("Please enter your full name.");
          return;
        }

        payload = {
          name: formData.recruiterName.trim(),
          phone: formData.recruiterPhone.trim(),
          recruiterProfile: {
            designation: formData.designation.trim(),
          },
        };
      }

      if (activeTab === "preferences") {
        payload = {
          notificationPreferences: preferences,
        };
      }

      const { data } = await api.put("/profile/update", payload);

      if (data.success) {
        setSuccess(data.message || "Settings saved successfully.");
      } else {
        setError(data.message || "Unable to save settings.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong while saving settings."
      );
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: "company", label: "Company Profile", icon: Building2 },
    { id: "personal", label: "Personal Information", icon: UserRound },
    { id: "preferences", label: "Account Preferences", icon: Settings },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-slate-600">
          <LoaderCircle className="animate-spin" size={23} />
          <span className="font-medium">
            Loading recruiter settings...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-8 md:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold text-blue-600">
            Recruiter Workspace
          </p>

          <h1 className="text-3xl font-bold text-slate-900">
            Profile & Settings
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your recruiter account and company information.
          </p>
        </div>

        {/* Profile Banner */}
        <div className="mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-500" />

          <div className="flex flex-col gap-5 px-6 pb-6 sm:flex-row sm:items-end">
            <div className="-mt-12 flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-blue-50 text-blue-600">
              {companyLogo ? (
                <img
                  src={companyLogo}
                  alt="Company logo"
                  className="h-full w-full object-cover"
                />
              ) : (
                <Building2 size={40} />
              )}
            </div>

            <div className="pb-1">
              <h2 className="text-xl font-bold text-slate-900">
                {formData.companyName || "Your Company Name"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {formData.industry || "Add your company industry"}
              </p>
            </div>

            <div className="sm:ml-auto sm:pb-1">
              <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-xs font-semibold text-green-700">
                <ShieldCheck size={15} />
                Recruiter Account
              </span>
            </div>
          </div>
        </div>

        {/* Main Layout */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-4">
          {/* Sidebar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <h3 className="mb-4 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Account Settings
            </h3>

            <div className="space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setError("");
                      setSuccess("");
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                      activeTab === tab.id
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Icon size={19} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Settings Content */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-3">
            <form onSubmit={handleSave}>
              {/* Company Tab */}
              {activeTab === "company" && (
                <>
                  <div className="mb-7">
                    <h2 className="text-xl font-bold text-slate-900">
                      Company Information
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Tell candidates more about your organization.
                    </p>
                  </div>

                  {/* Company Logo Upload */}
                  <div className="mb-8 flex flex-wrap items-center gap-4">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-blue-50 text-blue-600">
                      {companyLogo ? (
                        <img
                          src={companyLogo}
                          alt="Company logo preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Building2 size={35} />
                      )}
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-800">
                        Company Logo
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        JPG, PNG or WEBP. Maximum file size: 5 MB.
                      </p>

                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleLogoSelection}
                        className="hidden"
                      />

                      <button
                        type="button"
                        disabled={uploadingLogo}
                        onClick={() => logoInputRef.current?.click()}
                        className="mt-3 flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {uploadingLogo ? (
                          <LoaderCircle
                            size={15}
                            className="animate-spin"
                          />
                        ) : (
                          <Camera size={15} />
                        )}

                        {uploadingLogo
                          ? "Uploading..."
                          : companyLogo
                            ? "Change Logo"
                            : "Upload Logo"}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <FormField label="Company Name">
                      <input
                        required
                        value={formData.companyName}
                        onChange={(e) =>
                          updateField("companyName", e.target.value)
                        }
                        placeholder="Enter company name"
                        className="form-input"
                      />
                    </FormField>

                    <FormField label="Industry">
                      <input
                        value={formData.industry}
                        onChange={(e) =>
                          updateField("industry", e.target.value)
                        }
                        placeholder="e.g. Information Technology"
                        className="form-input"
                      />
                    </FormField>

                    <FormField label="Company Website">
                      <div className="relative">
                        <Globe
                          size={17}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="url"
                          value={formData.website}
                          onChange={(e) =>
                            updateField("website", e.target.value)
                          }
                          placeholder="https://example.com"
                          className="form-input pl-10"
                        />
                      </div>
                    </FormField>

                    <FormField label="Company Size">
                      <select
                        value={formData.companySize}
                        onChange={(e) =>
                          updateField("companySize", e.target.value)
                        }
                        className="form-input"
                      >
                        <option>1-10 Employees</option>
                        <option>11-50 Employees</option>
                        <option>51-200 Employees</option>
                        <option>201-500 Employees</option>
                        <option>501-1000 Employees</option>
                        <option>1000+ Employees</option>
                      </select>
                    </FormField>

                    <FormField label="Company Location">
                      <div className="relative">
                        <MapPin
                          size={17}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          value={formData.location}
                          onChange={(e) =>
                            updateField("location", e.target.value)
                          }
                          placeholder="City, Country"
                          className="form-input pl-10"
                        />
                      </div>
                    </FormField>
                  </div>

                  <div className="mt-5">
                    <FormField label="Company Description">
                      <textarea
                        rows={5}
                        value={formData.description}
                        onChange={(e) =>
                          updateField("description", e.target.value)
                        }
                        placeholder="Tell candidates about your company, culture and mission..."
                        className="form-input resize-none"
                      />
                    </FormField>
                  </div>
                </>
              )}

              {/* Personal Information Tab */}
              {activeTab === "personal" && (
                <>
                  <div className="mb-7">
                    <h2 className="text-xl font-bold text-slate-900">
                      Personal Information
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Update your recruiter contact information.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <FormField label="Full Name">
                      <div className="relative">
                        <UserRound
                          size={17}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          required
                          value={formData.recruiterName}
                          onChange={(e) =>
                            updateField("recruiterName", e.target.value)
                          }
                          placeholder="Your full name"
                          className="form-input pl-10"
                        />
                      </div>
                    </FormField>

                    <FormField label="Designation">
                      <div className="relative">
                        <BriefcaseBusiness
                          size={17}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          value={formData.designation}
                          onChange={(e) =>
                            updateField("designation", e.target.value)
                          }
                          placeholder="HR Manager"
                          className="form-input pl-10"
                        />
                      </div>
                    </FormField>

                    <FormField label="Email Address">
                      <div className="relative">
                        <Mail
                          size={17}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="email"
                          value={formData.recruiterEmail}
                          readOnly
                          className="form-input cursor-not-allowed bg-slate-50 pl-10 text-slate-500"
                        />
                      </div>

                      <p className="mt-1 text-xs text-slate-400">
                        Email changes require a separate verification process.
                      </p>
                    </FormField>

                    <FormField label="Phone Number">
                      <div className="relative">
                        <Phone
                          size={17}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="tel"
                          value={formData.recruiterPhone}
                          onChange={(e) =>
                            updateField("recruiterPhone", e.target.value)
                          }
                          placeholder="+91 9876543210"
                          className="form-input pl-10"
                        />
                      </div>
                    </FormField>
                  </div>
                </>
              )}

              {/* Preferences Tab */}
              {activeTab === "preferences" && (
                <>
                  <div className="mb-7">
                    <h2 className="text-xl font-bold text-slate-900">
                      Account Preferences
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Manage your recruitment notification preferences.
                    </p>
                  </div>

                  <div className="space-y-5">
                    <PreferenceItem
                      title="Email Notifications"
                      description="Receive important updates through email."
                      enabled={preferences.emailNotifications}
                      onChange={(value) =>
                        updatePreference("emailNotifications", value)
                      }
                    />

                    <PreferenceItem
                      title="Application Updates"
                      description="Get notified when candidates apply for your jobs."
                      enabled={preferences.applicationUpdates}
                      onChange={(value) =>
                        updatePreference("applicationUpdates", value)
                      }
                    />

                    <PreferenceItem
                      title="Weekly Analytics"
                      description="Receive weekly recruitment performance summaries."
                      enabled={preferences.weeklyAnalytics}
                      onChange={(value) =>
                        updatePreference("weeklyAnalytics", value)
                      }
                    />
                  </div>

                  <div className="mt-6 flex items-start gap-3 rounded-xl bg-blue-50 p-4 text-blue-700">
                    <Bell size={19} className="mt-0.5 shrink-0" />
                    <p className="text-xs leading-5">
                      Your notification preferences are saved to your account.
                      Actual email delivery and scheduled analytics emails
                      require a notification service integration.
                    </p>
                  </div>
                </>
              )}

              {/* Feedback */}
              {error && (
                <div className="mt-6 flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle size={18} />
                  {error}
                </div>
              )}

              {success && (
                <div className="mt-6 flex items-center gap-2 rounded-xl bg-green-50 p-4 text-sm text-green-700">
                  <CheckCircle2 size={18} />
                  {success}
                </div>
              )}

              {/* Save Button */}
              <div className="mt-8 flex flex-wrap items-center justify-end gap-4 border-t border-slate-100 pt-6">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : (
                    <Save size={18} />
                  )}

                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      {children}
    </div>
  );
}

function PreferenceItem({ title, description, enabled, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={() => onChange(!enabled)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          enabled ? "bg-blue-600" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
            enabled ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}
