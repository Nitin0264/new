
import { useState } from "react";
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
} from "lucide-react";

export default function RecruiterSettings() {
  const [activeTab, setActiveTab] = useState("company");
  const [saved, setSaved] = useState(false);

  const [formData, setFormData] = useState({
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
  });

  const updateField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    setSaved(false);
  };

  const handleSave = (e) => {
    e.preventDefault();

    // Temporary frontend save.
    // Backend integration will be added later.
    setSaved(true);
  };

  const tabs = [
    { id: "company", label: "Company Profile", icon: Building2 },
    { id: "personal", label: "Personal Information", icon: UserRound },
    { id: "preferences", label: "Account Preferences", icon: Settings },
  ];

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
            <div className="-mt-12 flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-blue-50 text-blue-600">
              <Building2 size={40} />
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
                    onClick={() => setActiveTab(tab.id)}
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

                  {/* Company Logo */}
                  <div className="mb-8 flex items-center gap-4">
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                      <Building2 size={35} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-800">
                        Company Logo
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        Logo upload will be connected later.
                      </p>

                      <button
                        type="button"
                        disabled
                        className="mt-3 flex cursor-not-allowed items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-400"
                      >
                        <Camera size={15} />
                        Upload Logo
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
                          required
                          value={formData.recruiterEmail}
                          onChange={(e) =>
                            updateField("recruiterEmail", e.target.value)
                          }
                          placeholder="you@company.com"
                          className="form-input pl-10"
                        />
                      </div>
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

              {activeTab === "preferences" && (
                <>
                  <div className="mb-7">
                    <h2 className="text-xl font-bold text-slate-900">
                      Account Preferences
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Manage your account preferences.
                    </p>
                  </div>

                  <div className="space-y-5">

                    <PreferenceItem
                      title="Email Notifications"
                      description="Receive updates about new applications."
                    />

                    <PreferenceItem
                      title="Application Updates"
                      description="Get notified when candidates apply."
                    />

                    <PreferenceItem
                      title="Weekly Analytics"
                      description="Receive weekly recruitment performance summaries."
                    />

                  </div>

                  <p className="mt-6 text-xs text-slate-400">
                    Notification preferences will be connected to the backend later.
                  </p>
                </>
              )}

              {/* Save Button */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">

                {saved && (
                  <p className="text-sm font-medium text-green-600">
                    Changes saved locally!
                  </p>
                )}

                <button
                  type="submit"
                  className="ml-auto flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
                >
                  <Save size={18} />
                  Save Changes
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

function PreferenceItem({ title, description }) {
  const [enabled, setEnabled] = useState(true);

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-800">
          {title}
        </h3>

        <p className="mt-1 text-xs text-slate-500">
          {description}
        </p>
      </div>

      <button
        type="button"
        onClick={() => setEnabled(!enabled)}
        aria-pressed={enabled}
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
