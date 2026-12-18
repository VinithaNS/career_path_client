import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Camera, Save, User } from "lucide-react";

import { SERVER_BASE_URL } from "../../services/api";
import {
  getCurrentUser,
  updateUserProfile,
  uploadAvatar
} from "../../services/authService";
import {
  createStudentProfile,
  updateStudentProfile
} from "../../services/studentService";
import { useAuth } from "../../pages/context/AuthContext";

import "./MyProfile.css";

const MyProfile = () => {
  const {
    user: authUser,
    loading: authLoading,
    studentProfile,
    updateLocalUser,
    refreshStudentProfile
  } = useAuth();

  const [userData, setUserData] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        const response = await getCurrentUser();
        if (!isMounted) return;

        if (response?.success && response?.data) {
          setUserData(response.data);
          return;
        }

        if (response?.userId || response?._id || response?.email) {
          setUserData(response.userId || response);
          return;
        }

        if (authUser) {
          setUserData(authUser);
        } else {
          setError(response?.message || "Unable to load your profile.");
        }
      } catch (err) {
        if (!isMounted) return;
        if (authUser) {
          setUserData(authUser);
        } else {
          setError(
            err?.response?.data?.message || "Unable to load your profile."
          );
        }
      } finally {
        if (isMounted) setLoadingUser(false);
      }
    };

    load();
    return () => {
      isMounted = false;
    };
  }, [authUser]);

  if (authLoading || loadingUser) {
    return (
      <section className="my-profile-page">
        <div className="my-profile-container">
          <p>Loading your profile...</p>
        </div>
      </section>
    );
  }

  if (error && !userData) {
    return (
      <section className="my-profile-page">
        <div className="my-profile-container">
          <p className="profile-error">{error}</p>
        </div>
      </section>
    );
  }

  const resolvedStudentProfile = userData?.studentProfile || studentProfile;

  return (
    <ProfileForm
      key={`${userData?._id || userData?.id || "user"}-${resolvedStudentProfile?._id || "no-student"}`}
      user={userData}
      studentProfile={resolvedStudentProfile}
      updateLocalUser={updateLocalUser}
      refreshStudentProfile={refreshStudentProfile}
    />
  );
};

const compressAvatarImage = (file, maxDim = 320, quality = 0.82) =>
  new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      try {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob) {
              resolve(file);
              return;
            }
            resolve(
              new File([blob], "avatar.jpg", { type: "image/jpeg" })
            );
          },
          "image/jpeg",
          quality
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });

const ProfileForm = ({
  user,
  studentProfile,
  updateLocalUser,
  refreshStudentProfile
}) => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const [form, setForm] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    mobile: user?.mobile || "",
    address: studentProfile?.address || "",
    city: studentProfile?.city || "",
    state: studentProfile?.state || "",
    schoolName: studentProfile?.schoolName || "",
    currentClass: studentProfile?.currentClass || "",
    stream: studentProfile?.stream || ""
  });

  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAvatarClick = () => fileInputRef.current?.click();

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5MB or less.");
      return;
    }

    setError("");
    setMessage("");

    try {
      setUploading(true);
      const optimizedFile = await compressAvatarImage(file);
      const response = await uploadAvatar(optimizedFile);
      const uploadedPath = response?.data?.avatarUrl || response?.avatarUrl;

      if (response?.success && uploadedPath) {
        setAvatarUrl(uploadedPath);
        updateLocalUser({ avatarUrl: uploadedPath });
        setMessage("Profile photo updated.");
      } else {
        setError(response?.message || "Upload failed.");
      }
    } catch (err) {
      if (err?.response?.status === 404) {
        setError(
          "Photo upload route (/api/students/upload-avatar) is not deployed on the configured backend server yet."
        );
      } else {
        setError(
          err?.response?.data?.message ||
            err?.response?.data?.error ||
            "Upload failed."
        );
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      setSaving(true);

      let accountUpdateUnsupported = false;

      try {
        const userResponse = await updateUserProfile({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          mobile: form.mobile
        });

        const updatedUser = userResponse?.data || (userResponse?._id ? userResponse : null);

        if (userResponse?.success === false || !updatedUser) {
          setError(userResponse?.message || "Unable to update profile.");
          return;
        }

        updateLocalUser({
          firstName: updatedUser.firstName,
          lastName: updatedUser.lastName,
          email: updatedUser.email,
          mobile: updatedUser.mobile
        });
      } catch (userErr) {
        const rawMsg = String(
          userErr?.response?.data?.message ||
            userErr?.response?.data?.error ||
            ""
        );
        const isLegacyRouteMismatch =
          userErr?.response?.status === 404 ||
          rawMsg.includes('Cast to ObjectId failed for value "update"');

        if (isLegacyRouteMismatch) {
          accountUpdateUnsupported = true;
        } else {
          throw userErr;
        }
      }

      const academicPayload = {
        address: form.address,
        city: form.city,
        state: form.state,
        schoolName: form.schoolName,
        currentClass: form.currentClass,
        stream: form.stream
      };

      const hasAcademicData = Object.values(academicPayload).some((v) =>
        Boolean(String(v || "").trim())
      );

      let studentSaved = false;

      if (studentProfile?._id) {
        const studentResponse = await updateStudentProfile(
          studentProfile._id,
          academicPayload
        );
        if (studentResponse?.success || studentResponse?._id || studentResponse?.data?._id) {
          studentSaved = true;
          await refreshStudentProfile();
        }
      } else if (hasAcademicData || user?.role === "student") {
        const createdRes = await createStudentProfile(academicPayload);
        if (createdRes?.success || createdRes?._id || createdRes?.data?._id) {
          studentSaved = true;
          await refreshStudentProfile();
        }
      }

      if (accountUpdateUnsupported) {
        if (studentSaved) {
          setMessage(
            "Academic details updated. Account details route (/api/students/update) is not available on the configured backend server yet."
          );
        } else {
          setError(
            "Backend server does not have the latest profile update route (/api/students/update). Deploy the updated backend or use the local server."
          );
        }
        return;
      }

      setMessage("Profile updated successfully.");
      redirectTimerRef.current = setTimeout(() => {
        navigate("/", { replace: true });
      }, 600);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="my-profile-page">
      <div className="my-profile-container">
        <h1>My Profile</h1>
        <p className="my-profile-subtitle">
          Update your personal and academic details.
        </p>

        <div className="my-profile-card">
          <div className="avatar-section">
            <div className="avatar-wrapper" onClick={handleAvatarClick}>
              {avatarUrl ? (
                <img
                  src={
                    avatarUrl.startsWith("http") ||
                    avatarUrl.startsWith("data:")
                      ? avatarUrl
                      : `${SERVER_BASE_URL}${avatarUrl}`
                  }
                  alt="Profile"
                />
              ) : (
                <User size={36} />
              )}
              <div className="avatar-overlay">
                <Camera size={18} />
              </div>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarChange}
              hidden
            />
            <span className="avatar-hint">
              {uploading ? "Uploading..." : "Click to change photo"}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="my-profile-form">
            <h3>Account Details</h3>
            <div className="form-row">
              <input
                name="firstName"
                placeholder="First name"
                value={form.firstName}
                onChange={handleChange}
                required
              />
              <input
                name="lastName"
                placeholder="Last name"
                value={form.lastName}
                onChange={handleChange}
              />
            </div>
            <div className="form-row">
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
                required
              />
              <input
                name="mobile"
                placeholder="Mobile number"
                value={form.mobile}
                onChange={handleChange}
              />
            </div>

            <h3>Address</h3>
            <input
              name="address"
              placeholder="Street address"
              value={form.address}
              onChange={handleChange}
            />
            <div className="form-row">
              <input
                name="city"
                placeholder="City"
                value={form.city}
                onChange={handleChange}
              />
              <input
                name="state"
                placeholder="State"
                value={form.state}
                onChange={handleChange}
              />
            </div>

            <h3>Academic Details</h3>
            <input
              name="schoolName"
              placeholder="School name"
              value={form.schoolName}
              onChange={handleChange}
            />
            <div className="form-row">
              <input
                name="currentClass"
                placeholder="Current class"
                value={form.currentClass}
                onChange={handleChange}
              />
              <input
                name="stream"
                placeholder="Stream"
                value={form.stream}
                onChange={handleChange}
              />
            </div>

            {error && <p className="profile-error">{error}</p>}
            {message && <p className="profile-success">{message}</p>}

            <button type="submit" className="save-button" disabled={saving}>
              <Save size={17} />
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default MyProfile;
