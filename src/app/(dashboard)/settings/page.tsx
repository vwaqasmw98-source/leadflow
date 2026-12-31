"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  User,
  Mail,
  Calendar,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  Settings2,
  Globe,
  Bell,
  Save,
  ChevronDown,
  Check,
  Search,
  AlertTriangle,
  Trash2,
  X,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";

const timezones = [
  { value: "Asia/Karachi", label: "Pakistan (Karachi)" },
  { value: "Asia/Dubai", label: "Dubai (UAE)" },
  { value: "Asia/Kolkata", label: "India (Kolkata)" },
  { value: "Europe/London", label: "London (UK)" },
  { value: "Europe/Berlin", label: "Berlin (Germany)" },
  { value: "America/New_York", label: "New York (USA)" },
  { value: "America/Los_Angeles", label: "Los Angeles (USA)" },
  { value: "America/Chicago", label: "Chicago (USA)" },
  { value: "Australia/Sydney", label: "Sydney (Australia)" },
  { value: "UTC", label: "UTC" },
];

const dateFormats = [
  { value: "DD/MM/YYYY", label: "DD/MM/YYYY (27/12/2026)" },
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY (12/27/2026)" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD (2026-12-27)" },
];

type Preferences = {
  timezone: string;
  dateFormat: string;
  leadGenerationEmails: boolean;
  followUpReminderEmails: boolean;
  productUpdatesEmails: boolean;
};

const defaultPreferences: Preferences = {
  timezone: "Asia/Karachi",
  dateFormat: "DD/MM/YYYY",
  leadGenerationEmails: true,
  followUpReminderEmails: true,
  productUpdatesEmails: false,
};


type DropdownOption = {
    value: string;
    label: string;
  };
  
  function CustomDropdown({
    label,
    value,
    options,
    onChange,
    searchable = false,
  }: {
    label: string;
    value: string;
    options: DropdownOption[];
    onChange: (value: string) => void;
    searchable?: boolean;
  }) {
    const [open, setOpen] = useState(false);
const [search, setSearch] = useState("");
const [openUpwards, setOpenUpwards] = useState(false);
const dropdownRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
      function handleClickOutside(event: MouseEvent) {
        if (
          dropdownRef.current &&
          !dropdownRef.current.contains(event.target as Node)
        ) {
          setOpen(false);
          setSearch("");
        }
      }
  
      document.addEventListener("mousedown", handleClickOutside);
  
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, []);

    useEffect(() => {
        if (!open || !dropdownRef.current) return;
      
        function checkPosition() {
          if (!dropdownRef.current) return;
      
          const rect = dropdownRef.current.getBoundingClientRect();
          const spaceBelow = window.innerHeight - rect.bottom;
          const spaceAbove = rect.top;
      
          setOpenUpwards(spaceBelow < 340 && spaceAbove > spaceBelow);
        }
      
        checkPosition();
      
        window.addEventListener("resize", checkPosition);
      
        return () => {
          window.removeEventListener("resize", checkPosition);
        };
      }, [open]);
  
    const selectedOption = options.find(
      (option) => option.value === value
    );
  
    const filteredOptions = options.filter((option) =>
      option.label.toLowerCase().includes(search.toLowerCase())
    );
  
    return (
      <div className="relative" ref={dropdownRef}>
        <label className="mb-2 block text-sm font-medium text-gray-300">
          {label}
        </label>
  
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className={`flex w-full items-center justify-between rounded-xl border bg-[#111827] px-4 py-3 text-left text-sm transition-all duration-200 ${
            open
              ? "border-blue-500 ring-2 ring-blue-500/20"
              : "border-gray-700 hover:border-gray-600"
          }`}
        >
          <span className="truncate text-gray-100">
            {selectedOption?.label || "Select an option"}
          </span>
  
          <ChevronDown
            className={`ml-3 h-4 w-4 shrink-0 text-gray-400 transition-transform duration-200 ${
              open ? "rotate-180 text-blue-400" : ""
            }`}
          />
        </button>
  
        {open && (
            <div
  className={`absolute left-0 z-50 w-full overflow-hidden rounded-xl border border-gray-700 bg-[#111827] shadow-2xl shadow-black/40 ${
    openUpwards
      ? "bottom-full mb-2"
      : "top-full mt-2"
  }`}
>
            {searchable && (
              <div className="border-b border-gray-700 p-3">
                <div className="flex items-center gap-2 rounded-lg border border-gray-700 bg-[#090d18] px-3">
                  <Search className="h-4 w-4 shrink-0 text-gray-500" />
  
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search timezone..."
                    className="w-full bg-transparent py-2.5 text-sm text-white outline-none placeholder:text-gray-500"
                  />
                </div>
              </div>
            )}
  
            <div className="max-h-60 overflow-y-auto p-1.5">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => {
                  const isSelected = option.value === value;
  
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        onChange(option.value);
                        setOpen(false);
                        setSearch("");
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                        isSelected
                          ? "bg-blue-600/15 text-blue-400"
                          : "text-gray-300 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <span className="truncate">{option.label}</span>
  
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 text-blue-400" />
                      )}
                    </button>
                  );
                })
              ) : (
                <p className="px-3 py-5 text-center text-sm text-gray-500">
                  No results found
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
  

export default function SettingsPage() {
  const {
    data: session,
    isPending,
    refetch,
  } = authClient.useSession();

  const [menuOpen, setMenuOpen] = useState(false);

  // Profile
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Security
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [securityMessage, setSecurityMessage] = useState("");
  const [securitySuccess, setSecuritySuccess] = useState(false);

  // Preferences
  const [preferences, setPreferences] =
    useState<Preferences>(defaultPreferences);
  const [loadingPreferences, setLoadingPreferences] = useState(true);
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [preferencesMessage, setPreferencesMessage] = useState("");
  const [preferencesSuccess, setPreferencesSuccess] = useState(false);

  const user = session?.user;

  const [hasCredentialAccount, setHasCredentialAccount] = useState(false);
const [deleteModalOpen, setDeleteModalOpen] = useState(false);
const [deletePassword, setDeletePassword] = useState("");
const [showDeletePassword, setShowDeletePassword] = useState(false);
const [deletingAccount, setDeletingAccount] = useState(false);
const [deleteMessage, setDeleteMessage] = useState("");

useEffect(() => {
    async function checkAccounts() {
      const { data, error } = await authClient.listAccounts();
  
      if (!error && data) {
        setHasCredentialAccount(
          data.some((account) => account.providerId === "credential")
        );
      }
    }
  
    if (user) {
      checkAccounts();
    }
  }, [user?.id]);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
    }
  }, [user?.id, user?.name]);



  useEffect(() => {
    async function loadPreferences() {
      try {
        const response = await fetch("/api/settings/preferences");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load preferences.");
        }

        if (data.preferences) {
          setPreferences({
            timezone: data.preferences.timezone,
            dateFormat: data.preferences.dateFormat,
            leadGenerationEmails: data.preferences.leadGenerationEmails,
            followUpReminderEmails: data.preferences.followUpReminderEmails,
            productUpdatesEmails: data.preferences.productUpdatesEmails,
          });
        }
      } catch (error) {
        setPreferencesMessage(
          error instanceof Error
            ? error.message
            : "Unable to load preferences."
        );
      } finally {
        setLoadingPreferences(false);
      }
    }

    loadPreferences();
  }, []);

  async function handleUpdateProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name.trim()) {
      setProfileSuccess(false);
      setMessage("Name cannot be empty.");
      return;
    }

    setSaving(true);
    setMessage("");
    setProfileSuccess(false);

    try {
      const result = await authClient.updateUser({
        name: name.trim(),
      });

      if (result.error) {
        setMessage(result.error.message || "Unable to update profile.");
        return;
      }

      await refetch();
      setProfileSuccess(true);
      setMessage("Profile updated successfully.");
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSecurityMessage("");
    setSecuritySuccess(false);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setSecurityMessage("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setSecurityMessage("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setSecurityMessage("New passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setSecurityMessage(
        "New password must be different from current password."
      );
      return;
    }

    setChangingPassword(true);

    try {
      const result = await authClient.$fetch("/change-password", {
        method: "POST",
        body: {
          currentPassword,
          newPassword,
          revokeOtherSessions,
        },
      });

      if (result.error) {
        const errorMessage = result.error.message || "";

        if (errorMessage.includes("INVALID_PASSWORD")) {
          setSecurityMessage("Your current password is incorrect.");
        } else if (
          errorMessage.includes("CREDENTIAL_ACCOUNT_NOT_FOUND")
        ) {
          setSecurityMessage(
            "No password is configured for this account. Please use the account recovery process."
          );
        } else {
          setSecurityMessage(
            errorMessage || "Unable to change password."
          );
        }

        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSecuritySuccess(true);
      setSecurityMessage("Password changed successfully.");
    } catch {
      setSecurityMessage("Something went wrong. Please try again.");
    } finally {
      setChangingPassword(false);
    }
  }

  function updatePreference<K extends keyof Preferences>(
    key: K,
    value: Preferences[K]
  ) {
    setPreferences((previous) => ({
      ...previous,
      [key]: value,
    }));

    setPreferencesMessage("");
    setPreferencesSuccess(false);
  }

  async function handleSavePreferences(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSavingPreferences(true);
    setPreferencesMessage("");
    setPreferencesSuccess(false);

    try {
      const response = await fetch("/api/settings/preferences", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(preferences),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save preferences.");
      }

      setPreferencesSuccess(true);
      setPreferencesMessage("Preferences saved successfully.");
    } catch (error) {
      setPreferencesMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSavingPreferences(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-700/70 bg-[#0d1322] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-blue-500";

  const labelClass =
    "mb-2 block text-sm font-medium text-gray-300";

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090d18] text-gray-400">
        Loading settings...
      </div>
    );
  }

  if (!user) return null;

  async function handleDeleteAccount(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
  
    setDeletingAccount(true);
    setDeleteMessage("");
  
    try {
      const result = await authClient.deleteUser({
        ...(hasCredentialAccount ? { password: deletePassword } : {}),
        callbackURL: `${window.location.origin}/login`,
      });
  
      if (result.error) {
        console.error("Delete Account Error:", result.error);
      
        setDeleteMessage(
          result.error.message ||
          result.error.statusText ||
          "Unable to process account deletion. Check console for details."
        );
        return;
      }
  
      setDeleteMessage(
        "Verification email sent. Please check your inbox to confirm account deletion."
      );
    } catch {
      setDeleteMessage("Something went wrong. Please try again.");
    } finally {
      setDeletingAccount(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#090d18] text-white">
      <div className="flex min-h-screen">
        <Sidebar
          isOpen={menuOpen}
          onClose={() => setMenuOpen(false)}
        />

        <section className="min-w-0 flex-1">
          <Header
            onMenuClick={() => setMenuOpen(true)}
            title="Settings"
            subtitle="Manage your account and preferences"
          />

          <div className="w-full mx-auto  space-y-6 px-4 py-6 sm:px-6 lg:px-8">

            {/* Profile Information */}
            <section className="rounded-2xl border border-gray-800 bg-[#111827] p-5 sm:p-6">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-blue-500/10 p-3">
                  <User className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">
                    Profile Information
                  </h2>
                  <p className="text-sm text-gray-400">
                    Manage your personal account details.
                  </p>
                </div>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-5">
                <div>
                  <label className={labelClass}>Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setMessage("");
                      setProfileSuccess(false);
                    }}
                    placeholder="Enter your name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Email Address</label>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex flex-1 items-center gap-3 rounded-xl border border-gray-700/70 bg-[#0d1322] px-4 py-3">
                      <Mail className="h-4 w-4 shrink-0 text-gray-500" />
                      <span className="truncate text-sm text-gray-300">
                        {user.email}
                      </span>
                    </div>

                    {user.emailVerified && (
                      <span className="flex items-center gap-1 rounded-lg border border-green-500/20 bg-green-500/10 px-3 py-2 text-xs font-medium text-green-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verified
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                  <Calendar className="h-4 w-4" />
                  Account created:{" "}
                  {new Date(user.createdAt).toLocaleDateString()}
                </div>

                {message && (
                  <p className={`text-sm ${profileSuccess ? "text-green-400" : "text-red-400"}`}>
                    {message}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Profile"}
                </button>
              </form>
            </section>

            {/* Security Settings */}
            <section className="rounded-2xl border border-gray-800 bg-[#111827] p-5 sm:p-6">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-blue-500/10 p-3">
                  <ShieldCheck className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">
                    Security Settings
                  </h2>
                  <p className="text-sm text-gray-400">
                    Keep your account secure with a strong password.
                  </p>
                </div>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-5">
                {[
                  {
                    label: "Current Password",
                    value: currentPassword,
                    setter: setCurrentPassword,
                    placeholder: "Enter current password",
                  },
                  {
                    label: "New Password",
                    value: newPassword,
                    setter: setNewPassword,
                    placeholder: "Enter new password",
                  },
                  {
                    label: "Confirm New Password",
                    value: confirmPassword,
                    setter: setConfirmPassword,
                    placeholder: "Confirm new password",
                  },
                ].map((field) => (
                  <div key={field.label}>
                    <label className={labelClass}>
                      {field.label}
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                      <input
                        type={showPasswords ? "text" : "password"}
                        value={field.value}
                        onChange={(e) => field.setter(e.target.value)}
                        placeholder={field.placeholder}
                        className={`${inputClass} pl-11 pr-12`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords(!showPasswords)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-white"
                        aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
                      >
                        {showPasswords ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-800 bg-[#0d1322] p-4">
                  <input
                    type="checkbox"
                    checked={revokeOtherSessions}
                    onChange={(e) => setRevokeOtherSessions(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-blue-600"
                  />
                  <span>
                    <span className="block text-sm font-medium text-gray-200">
                      Revoke other sessions
                    </span>
                    <span className="mt-1 block text-xs text-gray-500">
                      Sign out from other devices after changing your password.
                    </span>
                  </span>
                </label>

                {securityMessage && (
                  <p className={`text-sm ${securitySuccess ? "text-green-400" : "text-red-400"}`}>
                    {securityMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={changingPassword}
                  className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {changingPassword ? "Changing Password..." : "Change Password"}
                </button>
              </form>
            </section>

            {/* Account Preferences */}
            <section className="rounded-2xl border border-gray-800 bg-[#111827] p-5 sm:p-6">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-blue-500/10 p-3">
                  <Settings2 className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">
                    Account Preferences
                  </h2>
                  <p className="text-sm text-gray-400">
                    Customize your regional settings and notifications.
                  </p>
                </div>
              </div>

              {loadingPreferences ? (
                <div className="py-8 text-center text-sm text-gray-400">
                  Loading preferences...
                </div>
              ) : (
                <form onSubmit={handleSavePreferences} className="space-y-7">

                  {/* Regional Preferences */}
                  <div>
                    <div className="mb-4 flex items-center gap-2">
                      <Globe className="h-4 w-4 text-blue-400" />
                      <h3 className="text-sm font-semibold text-gray-200">
                        Regional Preferences
                      </h3>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
  <CustomDropdown
    label="Timezone"
    value={preferences.timezone}
    options={timezones}
    onChange={(value) => updatePreference("timezone", value)}
    searchable
  />

  <CustomDropdown
    label="Date Format"
    value={preferences.dateFormat}
    options={dateFormats}
    onChange={(value) => updatePreference("dateFormat", value)}
  />
</div>
                  </div>

                  <div className="border-t border-gray-800" />

                  {/* Email Notifications */}
                  <div>
                    <div className="mb-4 flex items-center gap-2">
                      <Bell className="h-4 w-4 text-blue-400" />
                      <h3 className="text-sm font-semibold text-gray-200">
                        Email Notifications
                      </h3>
                    </div>

                    <div className="space-y-3">
                      {[
                        {
                          key: "leadGenerationEmails" as const,
                          title: "Lead Generation Updates",
                          description: "Receive updates about your lead generation activities.",
                        },
                        {
                          key: "followUpReminderEmails" as const,
                          title: "Follow-up Reminders",
                          description: "Receive reminders when your lead follow-ups are due.",
                        },
                        {
                          key: "productUpdatesEmails" as const,
                          title: "Product Updates",
                          description: "Receive news about new features and improvements.",
                        },
                      ].map((item) => (
                        <label
                          key={item.key}
                          className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-gray-800 bg-[#0d1322] p-4 transition hover:border-gray-700"
                        >
                          <span className="min-w-0">
                            <span className="block text-sm font-medium text-gray-200">
                              {item.title}
                            </span>
                            <span className="mt-1 block text-xs leading-relaxed text-gray-500">
                              {item.description}
                            </span>
                          </span>

                          <input
                            type="checkbox"
                            checked={preferences[item.key]}
                            onChange={(e) => updatePreference(item.key, e.target.checked)}
                            className="h-5 w-5 shrink-0 cursor-pointer accent-blue-600"
                          />
                        </label>
                      ))}
                    </div>
                  </div>

                  {preferencesMessage && (
                    <p className={`text-sm ${preferencesSuccess ? "text-green-400" : "text-red-400"}`}>
                      {preferencesMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={savingPreferences || loadingPreferences}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {savingPreferences ? "Saving Preferences..." : "Save Preferences"}
                  </button>
                </form>
              )}
            </section>

         


{/* Danger Zone */}
<section className="rounded-2xl border border-red-500/20 bg-[#111827] p-5 sm:p-6">
  <div className="mb-6 flex items-center gap-3">
    <div className="rounded-xl bg-red-500/10 p-3">
      <AlertTriangle className="h-5 w-5 text-red-400" />
    </div>
    <div>
      <h2 className="text-lg font-semibold text-white">
        Danger Zone
      </h2>
      <p className="text-sm text-gray-400">
        Manage permanent account deletion.
      </p>
    </div>
  </div>

  <div className="flex flex-col gap-4 rounded-xl border border-red-500/15 bg-red-500/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between">
    <div className="max-w-xl">
      <h3 className="text-sm font-semibold text-gray-200">
        Delete Account
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-gray-400">
        Permanently delete your LeadFlow account and associated data.
        This action cannot be undone.
      </p>
    </div>

    <button
      type="button"
      onClick={() => {
        setDeleteMessage("");
        setDeletePassword("");
        setDeleteModalOpen(true);
      }}
      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-400 transition hover:border-red-500/50 hover:bg-red-500/20"
    >
      <Trash2 className="h-4 w-4" />
      Delete Account
    </button>
  </div>
</section>
</div>
        </section>

      </div>
    
      {/* Delete Account Confirmation Modal */}
      {deleteModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!deletingAccount) {
              setDeleteModalOpen(false);
              setDeleteMessage("");
              setDeletePassword("");
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            className="w-full max-w-md rounded-2xl border border-gray-700 bg-[#111827] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-red-500/10 p-3">
                  <Trash2 className="h-5 w-5 text-red-400" />
                </div>
                <div>
                  <h2
                    id="delete-modal-title"
                    className="text-lg font-semibold text-white"
                  >
                    Delete Account
                  </h2>
                  <p className="text-xs text-gray-400">
                    Account deletion confirmation
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => {
                  setDeleteModalOpen(false);
                  setDeleteMessage("");
                  setDeletePassword("");
                }}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/[0.05] p-4">
              <p className="text-sm leading-relaxed text-gray-300">
                Are you sure you want to delete your LeadFlow account?
                This action will permanently remove your account and
                associated data after email verification.
              </p>
            </div>

            <p className="mb-5 text-sm text-gray-400">
              A verification email will be sent to{" "}
              <span className="font-medium text-gray-200">
                {user.email}
              </span>
              . Your account will only be deleted after you confirm
              through that email.
            </p>

            <form onSubmit={handleDeleteAccount} className="space-y-4">
  {hasCredentialAccount && (
    <div>
      <label
        htmlFor="delete-password"
        className="mb-2 block text-sm font-medium text-gray-300"
      >
        Current Password
      </label>

      <div className="relative">
        <input
          id="delete-password"
          type={showPasswords ? "text" : "password"}
          required
          value={deletePassword}
          onChange={(e) => setDeletePassword(e.target.value)}
          placeholder="Enter your current password"
          className={`${inputClass} pr-12`}
        />

        <button
          type="button"
          onClick={() => setShowPasswords((prev) => !prev)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-white"
          aria-label={showPasswords ? "Hide password" : "Show password"}
        >
          {showPasswords ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  )}

  {deleteMessage && (
    <p
      className={`text-sm leading-relaxed ${
        deleteMessage.startsWith("Verification email sent")
          ? "text-green-400"
          : "text-red-400"
      }`}
    >
      {deleteMessage}
    </p>
  )}

  <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
    <button
      type="button"
      disabled={deletingAccount}
      onClick={() => {
        setDeleteModalOpen(false);
        setDeleteMessage("");
        setDeletePassword("");
      }}
      className="rounded-xl border border-gray-700 px-4 py-3 text-sm font-medium text-gray-300 transition hover:bg-white/5 disabled:opacity-50"
    >
      Cancel
    </button>

    <button
      type="submit"
      disabled={
        deletingAccount ||
        (hasCredentialAccount && !deletePassword.trim())
      }
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Trash2 className="h-4 w-4" />
      {deletingAccount ? "Sending..." : "Send Verification Email"}
    </button>
  </div>
</form>

          </div>
        </div>
      )}

    </main>
  );
}

