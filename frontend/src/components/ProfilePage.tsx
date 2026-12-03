import React, { useState, useRef } from 'react';
import { Camera, Save, UserCheck, Mail, Shield, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import type { UserProfile } from '../types';
import { updateProfileAPI, uploadAvatarAPI } from '../services/api';

interface ProfilePageProps {
  user: UserProfile | null;
  onUserUpdated: (user: UserProfile) => void;
  onOpenAuth: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ user, onUserUpdated, onOpenAuth }) => {
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [headline, setHeadline] = useState(user?.headline || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!user) {
    return (
      <div className="mx-auto max-w-lg v57-glass rounded-3xl p-10 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
          <UserCheck className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-white">Sign In Required</h2>
        <p className="mt-2 text-sm text-slate-400">
          Sign in or register to customize your HireShield AI profile, upload your photo, and manage your security identity.
        </p>
        <button
          onClick={onOpenAuth}
          className="mt-6 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/25 hover:brightness-110 transition"
        >
          Sign In / Create Account
        </button>
      </div>
    );
  }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage('');
    try {
      const updated = await uploadAvatarAPI(file);
      localStorage.setItem('hireshield_user', JSON.stringify(updated));
      onUserUpdated(updated);
      setMessage('Profile photo updated successfully!');
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setMessage(typeof detail === 'string' ? detail : 'Upload failed — try logging out & signing in again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const updated = await updateProfileAPI({ full_name: fullName, headline, bio });
      localStorage.setItem('hireshield_user', JSON.stringify(updated));
      onUserUpdated(updated);
      setMessage('Profile details saved to PostgreSQL!');
    } catch {
      setMessage('Error saving profile changes.');
    } finally {
      setSaving(false);
    }
  };

  const initials = user.full_name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Top Banner + Avatar Glass Card */}
      <div className="v57-glass rounded-3xl overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-cyan-500/25 via-indigo-500/25 to-purple-500/25 border-b border-white/10 relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.22),transparent_60%)]" />
        </div>

        <div className="px-6 pb-7 sm:px-8">
          <div className="relative -mt-14 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-5">
              <div className="relative group">
                <div className="h-28 w-28 rounded-2xl border-2 border-cyan-400/50 bg-slate-900/90 overflow-hidden shadow-2xl flex items-center justify-center">
                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.full_name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-3xl font-extrabold bg-gradient-to-br from-cyan-300 to-indigo-400 bg-clip-text text-transparent">
                      {initials}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  title="Upload Profile Photo"
                  className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400 text-slate-950 shadow-lg hover:bg-cyan-300 transition cursor-pointer"
                >
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </div>

              <div className="pb-1">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-2xl font-bold text-white">{user.full_name}</h2>
                  <span className="rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                    {user.role}
                  </span>
                </div>
                <p className="text-sm text-slate-300 mt-0.5">
                  {user.headline || 'HireShield AI Protected Member'}
                </p>
                <p className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                  <Mail className="h-3.5 w-3.5 text-cyan-400" />
                  {user.email}
                </p>
              </div>
            </div>

            <div className="v57-glass-card rounded-2xl px-4 py-2.5 flex items-center gap-2.5 text-xs">
              <Shield className="h-4 w-4 text-emerald-400" />
              <div>
                <p className="font-semibold text-emerald-300">Identity Shield Active</p>
                <p className="text-[11px] text-slate-400">ID #{user.id} • Verified Session</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Form */}
      <div className="v57-glass rounded-3xl p-6 sm:p-8">
        <h3 className="text-base font-bold text-white flex items-center gap-2 mb-5">
          <Sparkles className="h-4 w-4 text-cyan-400" />
          Profile Settings & Identity Details
        </h3>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl v57-input px-3.5 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Professional Headline</label>
              <input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Full-Stack Developer / Final Year B.Tech CSE"
                className="w-full rounded-xl v57-input px-3.5 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Bio / Career Focus</label>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Write a short summary about your skills, target roles, or organization..."
              className="w-full rounded-xl v57-input px-3.5 py-2.5 text-sm text-white focus:outline-none"
            />
          </div>

          {message && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2.5 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {message}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 transition"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};