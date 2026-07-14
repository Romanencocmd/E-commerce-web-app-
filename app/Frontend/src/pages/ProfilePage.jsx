import { AlertTriangle, Bell, Camera, CheckCircle2, ChevronDown, ChevronRight, Mail, Phone, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/ui/Button.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { useLanguage } from "../hooks/useLanguage.js";

const avatarMaxSizeBytes = 750 * 1024;
const acceptedAvatarTypes = ["image/jpeg", "image/png", "image/webp"];
const birthDatePattern = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const profileExtrasStorageKey = "marketly-profile-extras";

const genderOptions = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
  { label: "Prefer not to say", value: "hidden" },
];
const phoneCountryOptions = [
  { dialCode: "+1", flagClass: "flag-us", label: "United States", value: "us" },
  { dialCode: "+994", flagClass: "flag-az", label: "Azerbaijan", value: "az" },
  { dialCode: "+48", flagClass: "flag-pl", label: "Poland", value: "pl" },
  { dialCode: "+49", flagClass: "flag-de", label: "Germany", value: "de" },
  { dialCode: "+34", flagClass: "flag-es", label: "Spain", value: "es" },
  { dialCode: "+44", flagClass: "flag-gb", label: "United Kingdom", value: "gb" },
  { dialCode: "+33", flagClass: "flag-fr", label: "France", value: "fr" },
  { dialCode: "+39", flagClass: "flag-it", label: "Italy", value: "it" },
  { dialCode: "+90", flagClass: "flag-tr", label: "Turkey", value: "tr" },
  { dialCode: "+971", flagClass: "flag-ae", label: "United Arab Emirates", value: "ae" },
  { dialCode: "+1", flagClass: "flag-ca", label: "Canada", value: "ca" },
  { dialCode: "+31", flagClass: "flag-nl", label: "Netherlands", value: "nl" },
  { dialCode: "+995", flagClass: "flag-ge", label: "Georgia", value: "ge" },
];
const dayOptions = Array.from({ length: 31 }, (_, index) => {
  const value = String(index + 1).padStart(2, "0");
  return { label: String(index + 1), value };
});
const monthOptions = [
  { label: "Jan", value: "01" },
  { label: "Feb", value: "02" },
  { label: "Mar", value: "03" },
  { label: "Apr", value: "04" },
  { label: "May", value: "05" },
  { label: "Jun", value: "06" },
  { label: "Jul", value: "07" },
  { label: "Aug", value: "08" },
  { label: "Sep", value: "09" },
  { label: "Oct", value: "10" },
  { label: "Nov", value: "11" },
  { label: "Dec", value: "12" },
];
const yearOptions = Array.from({ length: 100 }, (_, index) => {
  const value = String(new Date().getFullYear() - index);
  return { label: value, value };
});

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U"
  );
}

function splitName(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" "),
  };
}

function getStoredProfileExtras(email, user) {
  const fallback = {
    accountDataVerified: false,
    gender: "male",
    notificationEmail: user?.email || "",
    phone: "",
    phoneCountry: "us",
  };

  if (!email || typeof window === "undefined") {
    return fallback;
  }

  try {
    const storedProfiles = JSON.parse(window.localStorage.getItem(profileExtrasStorageKey) || "{}");
    return {
      ...fallback,
      ...(storedProfiles[email] || {}),
    };
  } catch {
    return fallback;
  }
}

function saveStoredProfileExtras(email, extras) {
  if (!email || typeof window === "undefined") {
    return;
  }

  try {
    const storedProfiles = JSON.parse(window.localStorage.getItem(profileExtrasStorageKey) || "{}");
    window.localStorage.setItem(
      profileExtrasStorageKey,
      JSON.stringify({
        ...storedProfiles,
        [email]: extras,
      }),
    );
  } catch {
  }
}

function removeStoredProfileExtras(email) {
  if (!email || typeof window === "undefined") {
    return;
  }

  try {
    const storedProfiles = JSON.parse(window.localStorage.getItem(profileExtrasStorageKey) || "{}");
    delete storedProfiles[email];
    window.localStorage.setItem(profileExtrasStorageKey, JSON.stringify(storedProfiles));
  } catch {
  }
}

function getBirthDateParts(value) {
  if (!value) {
    return {
      day: "",
      month: "",
      year: "",
    };
  }

  const dateParts = value.includes("-") ? value.split("-").reverse() : value.split("/");
  const [day = "", month = "", year = ""] = dateParts;

  return {
    day: day.padStart(2, "0"),
    month: month.padStart(2, "0"),
    year: year.length === 2 ? `20${year}` : year,
  };
}

function isValidBirthDate(value) {
  const match = birthDatePattern.exec(value.trim());

  if (!match) {
    return false;
  }

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const parsedDate = new Date(year, month - 1, day);

  return (
    parsedDate.getFullYear() === year &&
    parsedDate.getMonth() === month - 1 &&
    parsedDate.getDate() === day &&
    parsedDate <= new Date()
  );
}

function getPhoneCountry(value) {
  return phoneCountryOptions.find((country) => country.value === value) || phoneCountryOptions[0];
}

function ProfileSelect({ label, onChange, openSelect, options, placeholder, selectKey, setOpenSelect, value }) {
  const selectedOption = options.find((option) => option.value === value);
  const isOpen = openSelect === selectKey;
  const triggerLabel = selectedOption?.label || placeholder;

  return (
    <div
      className={`profile-select${isOpen ? " open" : ""}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpenSelect(null);
        }
      }}
    >
      <button
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={label}
        className="profile-select-trigger"
        onClick={() => setOpenSelect(isOpen ? null : selectKey)}
        type="button"
      >
        <span className="profile-select-value">
          {selectedOption?.flagClass ? <span className={`country-flag ${selectedOption.flagClass}`} aria-hidden="true" /> : null}
          <span className="profile-select-copy">
            <span>{triggerLabel}</span>
            {selectedOption?.dialCode ? <small>{selectedOption.dialCode}</small> : null}
          </span>
        </span>
        <ChevronDown aria-hidden="true" />
      </button>
      {isOpen ? (
        <div className="profile-select-menu" role="listbox" aria-label={label}>
          {options.map((option) => (
            <button
              aria-selected={option.value === value}
              className={option.value === value ? "selected" : ""}
              key={option.value}
              onClick={() => {
                onChange(option.value);
                setOpenSelect(null);
              }}
              role="option"
              type="button"
            >
              <span className="profile-select-value">
                {option.flagClass ? <span className={`country-flag ${option.flagClass}`} aria-hidden="true" /> : null}
                <span className="profile-select-copy">
                  <span>{option.label}</span>
                  {option.dialCode ? <small>{option.dialCode}</small> : null}
                </span>
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function ProfilePage() {
  const { deleteAccount, isAuthenticated, resendVerificationEmail, updateProfile, user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const initialNameParts = splitName(user?.name);
  const initialBirthDate = getBirthDateParts(user?.birthDate);
  const [avatarDraft, setAvatarDraft] = useState(null);
  const [firstName, setFirstName] = useState(initialNameParts.firstName);
  const [lastName, setLastName] = useState(initialNameParts.lastName);
  const [birthDay, setBirthDay] = useState(initialBirthDate.day);
  const [birthMonth, setBirthMonth] = useState(initialBirthDate.month);
  const [birthYear, setBirthYear] = useState(initialBirthDate.year);
  const [profileExtras, setProfileExtras] = useState(() => getStoredProfileExtras(user?.email, user));
  const [openSelect, setOpenSelect] = useState(null);
  const [editingContact, setEditingContact] = useState(null);
  const [contactDraft, setContactDraft] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [isDeletePanelOpen, setIsDeletePanelOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [phoneCountryDraft, setPhoneCountryDraft] = useState(profileExtras.phoneCountry || "us");
  const [fieldError, setFieldError] = useState("");
  const [notice, setNotice] = useState("");
  const [avatarError, setAvatarError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const isEmailVerified = Boolean(user?.isEmailVerified ?? user?.is_email_verified);
  const avatarPreview = avatarDraft === null ? user?.avatarUrl : avatarDraft;
  const isAccountDataVerified = Boolean(profileExtras.accountDataVerified && isEmailVerified);
  const notificationEmail = profileExtras.notificationEmail || user?.email || "";
  const savedPhoneCountry = getPhoneCountry(profileExtras.phoneCountry);
  const displayPhone = profileExtras.phone ? `${savedPhoneCountry.dialCode} ${profileExtras.phone}` : "Not added";
  const phoneDraftCountry = getPhoneCountry(phoneCountryDraft);

  useEffect(() => {
    const nextNameParts = splitName(user?.name);
    const nextBirthDate = getBirthDateParts(user?.birthDate);
    setFirstName(nextNameParts.firstName);
    setLastName(nextNameParts.lastName);
    setBirthDay(nextBirthDate.day);
    setBirthMonth(nextBirthDate.month);
    setBirthYear(nextBirthDate.year);
    setProfileExtras(getStoredProfileExtras(user?.email, { email: user?.email, name: user?.name }));
    setAvatarDraft(null);
  }, [user?.birthDate, user?.email, user?.name]);

  function updateProfileExtra(key, value) {
    setProfileExtras((currentExtras) => ({
      ...currentExtras,
      [key]: value,
    }));
  }

  function persistProfileExtras(nextExtras, successMessage) {
    setProfileExtras(nextExtras);
    saveStoredProfileExtras(user.email, nextExtras);
    setFieldError("");
    setNotice(successMessage);
  }

  function handleAccountVerification() {
    persistProfileExtras(
      {
        ...profileExtras,
        accountDataVerified: true,
      },
      isEmailVerified ? "Account data confirmed" : "Account data saved. Verify your email to finish",
    );
  }

  function handleOpenContactEditor(field) {
    setFieldError("");
    setNotice("");
    setEditingContact(field);
    setContactDraft(field === "phone" ? profileExtras.phone || "" : notificationEmail);
    setPhoneCountryDraft(profileExtras.phoneCountry || "us");
  }

  function handleCancelContactEdit() {
    setEditingContact(null);
    setContactDraft("");
  }

  function handleSaveContactEdit() {
    const cleanedValue = contactDraft.trim();

    if (editingContact === "phone") {
      if (!phoneCountryDraft) {
        setFieldError("Choose a country first");
        return;
      }

      if (cleanedValue.replace(/\D/g, "").length < 6) {
        setFieldError("Enter a valid phone number");
        return;
      }
    }

    if (editingContact === "notificationEmail" && !emailPattern.test(cleanedValue)) {
      setFieldError("Enter a valid notification email");
      return;
    }

    const nextExtras = {
      ...profileExtras,
      [editingContact]: cleanedValue,
      ...(editingContact === "phone" ? { phoneCountry: phoneCountryDraft } : {}),
    };

    persistProfileExtras(nextExtras, editingContact === "phone" ? "Phone updated" : "Notification email updated");
    setEditingContact(null);
    setContactDraft("");
  }

  async function handleMainEmailAction() {
    setFieldError("");
    setNotice("");

    if (isEmailVerified) {
      try {
        await navigator.clipboard.writeText(user.email);
        setNotice("Main email copied");
      } catch {
        setNotice("Main email is verified");
      }
      return;
    }

    try {
      await resendVerificationEmail({ email: user.email });
      setNotice("Verification code sent");
    } catch (error) {
      setFieldError(error.message || "Could not send verification code");
    }
  }

  async function handleProfileSubmit(event) {
    event.preventDefault();
    setFieldError("");
    setNotice("");

    const cleanedFirstName = firstName.trim();
    const cleanedLastName = lastName.trim();
    const cleanedName = [cleanedFirstName, cleanedLastName].filter(Boolean).join(" ");
    const selectedBirthDate = `${birthDay}/${birthMonth}/${birthYear}`;

    if (cleanedName.length < 2) {
      setFieldError("Enter at least 2 characters");
      return;
    }

    if (!birthDay || !birthMonth || !birthYear || !isValidBirthDate(selectedBirthDate)) {
      setFieldError("Choose a valid birth date");
      return;
    }

    setIsSaving(true);

    try {
      await updateProfile({
        birthDate: selectedBirthDate,
        name: cleanedName,
        ...(avatarDraft !== null ? { avatarUrl: avatarDraft } : {}),
      });
      saveStoredProfileExtras(user.email, profileExtras);
      setAvatarDraft(null);
      setNotice("Profile updated");
    } catch (error) {
      setFieldError(error.message || "Could not update profile");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleAvatarChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    setAvatarError("");
    setNotice("");

    if (!file) {
      return;
    }

    if (!acceptedAvatarTypes.includes(file.type)) {
      setAvatarError("Upload a JPEG, PNG, or WebP image");
      return;
    }

    if (file.size > avatarMaxSizeBytes) {
      setAvatarError("Avatar must be smaller than 750 KB");
      return;
    }

    try {
      const avatarUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Could not read image"));
        reader.readAsDataURL(file);
      });

      setAvatarDraft(avatarUrl);
      setNotice("Avatar ready. Save profile to apply");
    } catch (error) {
      setAvatarError(error.message || "Could not update avatar");
    }
  }

  function handleAvatarRemove() {
    setAvatarError("");
    setNotice("Avatar will be removed after saving profile");
    setAvatarDraft("");
  }

  async function handleDeleteAccount() {
    setFieldError("");
    setNotice("");

    if (deleteConfirm.trim().toLowerCase() !== user.email.toLowerCase()) {
      setFieldError("Type your account email to delete the account");
      return;
    }

    setIsDeleting(true);

    try {
      await deleteAccount();
      removeStoredProfileExtras(user.email);
      navigate("/signup");
    } catch (error) {
      setFieldError(error.message || "Could not delete account");
      setIsDeleting(false);
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="page profile-page">
        <div className="section-header">
          <div>
            <p className="eyebrow">{t.settings.profile}</p>
            <h1>Your profile</h1>
            <p>Sign in or create an account to manage your store profile</p>
          </div>
        </div>

        <section className="settings-panel profile-panel" aria-label="Profile details">
          <div className="profile-actions">
            <Button as={Link} className="signup-button" to="/signup">
              Create account
            </Button>
            <Button as={Link} to="/login" variant="secondary">
              Sign in
            </Button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page profile-page">
      <section className="profile-layout" aria-label="Profile details">
        <form className="profile-account-card" onSubmit={handleProfileSubmit}>
          <div className="profile-account-top">
            <div className="profile-photo-stack">
              <label className="profile-photo-control" aria-label="Upload avatar">
                <input accept={acceptedAvatarTypes.join(",")} disabled={isSaving} onChange={handleAvatarChange} type="file" />
                <span className="profile-photo-frame">
                  {avatarPreview ? <img alt="" src={avatarPreview} /> : <span>{getInitials(user.name)}</span>}
                  <span className="profile-photo-camera">
                    <Camera aria-hidden="true" />
                  </span>
                </span>
              </label>
              {avatarPreview ? (
                <button className="profile-photo-remove" disabled={isSaving} onClick={handleAvatarRemove} type="button">
                  <X aria-hidden="true" />
                  Remove
                </button>
              ) : null}
            </div>

            <div className="profile-account-title">
              <h1>{[firstName, lastName].filter(Boolean).join(" ") || user.name}</h1>
              <span className="profile-email-line">{user.email}</span>
            </div>
          </div>

          <div className="profile-form-grid">
            <label className="field profile-field">
              First name
              <input
                autoComplete="given-name"
                onChange={(event) => setFirstName(event.target.value)}
                placeholder="First name"
                required
                type="text"
                value={firstName}
              />
            </label>
            <label className="field profile-field">
              Last name
              <input
                autoComplete="family-name"
                onChange={(event) => setLastName(event.target.value)}
                placeholder="Last name"
                type="text"
                value={lastName}
              />
            </label>
            <label className="field profile-field">
              Gender
              <ProfileSelect
                label="Gender"
                onChange={(value) => updateProfileExtra("gender", value)}
                openSelect={openSelect}
                options={genderOptions}
                placeholder="Gender"
                selectKey="gender"
                setOpenSelect={setOpenSelect}
                value={profileExtras.gender}
              />
            </label>
            <div className="field profile-field profile-birth-field">
              <span>Birth date</span>
              <div className="profile-date-selects">
                <ProfileSelect
                  label="Birth day"
                  onChange={setBirthDay}
                  openSelect={openSelect}
                  options={dayOptions}
                  placeholder="Day"
                  selectKey="birthDay"
                  setOpenSelect={setOpenSelect}
                  value={birthDay}
                />
                <ProfileSelect
                  label="Birth month"
                  onChange={setBirthMonth}
                  openSelect={openSelect}
                  options={monthOptions}
                  placeholder="Month"
                  selectKey="birthMonth"
                  setOpenSelect={setOpenSelect}
                  value={birthMonth}
                />
                <ProfileSelect
                  label="Birth year"
                  onChange={setBirthYear}
                  openSelect={openSelect}
                  options={yearOptions}
                  placeholder="Year"
                  selectKey="birthYear"
                  setOpenSelect={setOpenSelect}
                  value={birthYear}
                />
              </div>
            </div>
          </div>

          <div className="profile-save-row">
            <Button className="profile-save-button signup-button" disabled={isSaving} type="submit" variant="secondary">
              {isSaving ? "Saving" : "Save"}
            </Button>
          </div>
          {notice ? <p className="form-success">{notice}</p> : null}
          {fieldError ? <p className="field-error">{fieldError}</p> : null}
          {avatarError ? <p className="field-error">{avatarError}</p> : null}
        </form>

        <button className="profile-verification-card" onClick={handleAccountVerification} type="button">
          <span className="profile-verification-main">
            <CheckCircle2 aria-hidden="true" />
            <span>
              <strong>Account data verification</strong>
              <small>{isAccountDataVerified ? "Verified" : "Not verified"}</small>
            </span>
          </span>
          <ChevronRight aria-hidden="true" />
        </button>

        <section className="profile-contact-card" aria-label="Contact details">
          <h2>Contact details</h2>
          <div className="profile-contact-list">
            <div className="profile-contact-row">
              <Phone aria-hidden="true" />
              <div>
                <strong>Phone</strong>
                {profileExtras.phone ? (
                  <span className="profile-phone-summary">
                    <span className={`country-flag ${savedPhoneCountry.flagClass}`} aria-hidden="true" />
                    <span>{savedPhoneCountry.label}</span>
                    <strong>{displayPhone}</strong>
                  </span>
                ) : (
                  <span>Choose a country and add your number</span>
                )}
              </div>
              <button onClick={() => handleOpenContactEditor("phone")} type="button">
                {profileExtras.phone ? "Change" : "Add"}
              </button>
            </div>
            <div className="profile-contact-action-box">
              <strong>Delivery contact</strong>
              <span>Courier calls and SMS delivery updates will use this phone number</span>
            </div>
            {editingContact === "phone" ? (
              <div className="profile-phone-editor">
                <div className="profile-phone-editor-header">
                  <span className={`country-flag large ${phoneDraftCountry.flagClass}`} aria-hidden="true" />
                  <div>
                    <strong>{phoneDraftCountry.label}</strong>
                    <span>{phoneDraftCountry.dialCode}</span>
                  </div>
                </div>
                <div className="profile-phone-fields">
                  <label className="field profile-field">
                    Country
                    <ProfileSelect
                      label="Phone country"
                      onChange={setPhoneCountryDraft}
                      openSelect={openSelect}
                      options={phoneCountryOptions}
                      placeholder="Choose country"
                      selectKey="phoneCountry"
                      setOpenSelect={setOpenSelect}
                      value={phoneCountryDraft}
                    />
                  </label>
                  <label className="field profile-field">
                    Phone number
                    <input
                      autoFocus
                      inputMode="tel"
                      onChange={(event) => setContactDraft(event.target.value)}
                      placeholder={`${phoneDraftCountry.dialCode} 000 000 000`}
                      type="tel"
                      value={contactDraft}
                    />
                  </label>
                </div>
                <div className="profile-phone-actions">
                  <button onClick={handleSaveContactEdit} type="button">
                    Save phone
                  </button>
                  <button onClick={handleCancelContactEdit} type="button">
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}
            <div className="profile-contact-row">
              <Mail aria-hidden="true" />
              <div>
                <strong>Main email</strong>
                <span>{user.email}</span>
              </div>
              <button onClick={handleMainEmailAction} type="button">
                {isEmailVerified ? "Copy" : "Verify"}
              </button>
            </div>
            <div className="profile-contact-action-box">
              <strong>Account email</strong>
              <span>Receipts, email verification, and account recovery stay attached to this address</span>
            </div>
            <div className="profile-contact-row">
              <Bell aria-hidden="true" />
              <div>
                <strong>Notification email</strong>
                <span>{notificationEmail}</span>
              </div>
              <button onClick={() => handleOpenContactEditor("notificationEmail")} type="button">
                Change
              </button>
            </div>
            <div className="profile-contact-action-box">
              <strong>Notification inbox</strong>
              <span>Order status, delivery reminders, and support replies can be sent here</span>
            </div>
            {editingContact === "notificationEmail" ? (
              <div className="profile-contact-editor">
                <input
                  autoFocus
                  inputMode="email"
                  onChange={(event) => setContactDraft(event.target.value)}
                  placeholder="you@example.com"
                  type="email"
                  value={contactDraft}
                />
                <button onClick={handleSaveContactEdit} type="button">
                  Save
                </button>
                <button onClick={handleCancelContactEdit} type="button">
                  Cancel
                </button>
              </div>
            ) : null}
          </div>
        </section>

        <section className="profile-danger-card" aria-label="Delete account">
          <div>
            <AlertTriangle aria-hidden="true" />
            <span>
              <strong>Delete account</strong>
              <small>Remove your profile, session, and saved account data from this store</small>
            </span>
          </div>
          {!isDeletePanelOpen ? (
            <button onClick={() => setIsDeletePanelOpen(true)} type="button">
              Delete account
            </button>
          ) : (
            <div className="profile-delete-confirm">
              <label className="field">
                Type your email to confirm
                <input
                  onChange={(event) => setDeleteConfirm(event.target.value)}
                  placeholder={user.email}
                  type="email"
                  value={deleteConfirm}
                />
              </label>
              <div>
                <button disabled={isDeleting} onClick={handleDeleteAccount} type="button">
                  <Trash2 aria-hidden="true" />
                  {isDeleting ? "Deleting" : "Delete forever"}
                </button>
                <button
                  onClick={() => {
                    setDeleteConfirm("");
                    setIsDeletePanelOpen(false);
                  }}
                  type="button"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>
      </section>
    </div>
  );
}
