import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const Profile = () => {
  const { user, setUser } = useAuth();
  const profileForm = useForm({ defaultValues: { name: user?.name || "" } });
  const passwordForm = useForm();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const onSaveProfile = async (data) => {
    setSavingProfile(true);
    try {
      const { data: res } = await api.put("/auth/profile", data);
      const updated = { ...user, name: res.user.name };
      localStorage.setItem("user", JSON.stringify(updated));
      setUser(updated);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setSavingProfile(false);
    }
  };

  const onChangePassword = async (data) => {
    setSavingPassword(true);
    try {
      await api.put("/auth/change-password", data);
      toast.success("Password changed");
      passwordForm.reset();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not change password");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-8 px-6 py-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Profile & settings</h1>
        <p className="text-slate-500">Signed in as {user?.email} · {user?.role}</p>
      </div>

      <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="glass-card space-y-4 p-6">
        <h2 className="font-semibold">Profile details</h2>
        <div>
          <label className="mb-1 block text-sm font-medium">Full name</label>
          <input className="input-field" {...profileForm.register("name", { required: true })} />
        </div>
        <button type="submit" disabled={savingProfile} className="btn-primary">
          {savingProfile ? "Saving..." : "Save changes"}
        </button>
      </form>

      <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="glass-card space-y-4 p-6">
        <h2 className="font-semibold">Change password</h2>
        <div>
          <label className="mb-1 block text-sm font-medium">Current password</label>
          <input type="password" className="input-field" {...passwordForm.register("currentPassword", { required: true })} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">New password</label>
          <input
            type="password"
            className="input-field"
            {...passwordForm.register("newPassword", { required: true, minLength: 6 })}
          />
        </div>
        <button type="submit" disabled={savingPassword} className="btn-primary">
          {savingPassword ? "Updating..." : "Update password"}
        </button>
      </form>
    </div>
  );
};

export default Profile;
