import { useEffect, useRef, useState } from 'react';
import {
  Briefcase,
  Camera,
  CheckCircle2,
  Download,
  FileText,
  GraduationCap,
  Plus,
  Save,
  Trash2,
  Upload,
  User,
  X
} from 'lucide-react';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { useAuth } from '../hooks/useAuth';
import api, { SERVER_ORIGIN, getErrorMessage } from '../services/api';
import { formatDate, formatFileSize } from '../utils/formatters';
import { ConfirmDialog } from '../components/ConfirmDialog';

const SUGGESTED_SKILLS = [
  'HTML',
  'CSS',
  'JavaScript',
  'React.js',
  'Node.js',
  'Express.js',
  'MongoDB',
  'Python',
  'Java',
  'C',
  'SQL'
];

export function ProfilePage() {
  const { user, updateUserState } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    state: '',
    college: '',
    course: 'MCA',
    semester: '1',
    graduationYear: '',
    cgpa: '',
    previousQualification: '',
    preferredRole: '',
    preferredLocation: '',
    preferredWorkMode: ''
  });

  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [deletingResume, setDeletingResume] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [deleteResumeModal, setDeleteResumeModal] = useState(false);

  const resumeInputRef = useRef(null);
  const avatarInputRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    setFormData({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      city: user.city || '',
      state: user.state || '',
      college: user.college || '',
      course: user.course || 'MCA',
      semester: user.semester ? String(user.semester) : '1',
      graduationYear: user.graduationYear ? String(user.graduationYear) : '',
      cgpa: user.cgpa !== null && user.cgpa !== undefined ? String(user.cgpa) : '',
      previousQualification: user.previousQualification || '',
      preferredRole: user.preferredRole || '',
      preferredLocation: user.preferredLocation || '',
      preferredWorkMode: user.preferredWorkMode || ''
    });
    setSkills(Array.isArray(user.skills) ? user.skills : []);
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddSkill = (rawSkill) => {
    const trimmed = rawSkill.trim();
    if (!trimmed) return;
    const exists = skills.some((s) => s.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      toast.info(`${trimmed} is already in your skills list.`);
      return;
    }
    setSkills((prev) => [...prev, trimmed]);
    setSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Full name is required.');
      return;
    }
    if (!formData.college.trim()) {
      toast.error('College name is required.');
      return;
    }
    if (formData.cgpa !== '') {
      const parsedCgpa = Number(formData.cgpa);
      if (Number.isNaN(parsedCgpa) || parsedCgpa < 0 || parsedCgpa > 10) {
        toast.error('CGPA must be between 0 and 10.');
        return;
      }
    }

    setSavingProfile(true);
    try {
      const payload = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        college: formData.college.trim(),
        course: formData.course.trim() || 'MCA',
        semester: Number(formData.semester),
        graduationYear: formData.graduationYear ? Number(formData.graduationYear) : null,
        cgpa: formData.cgpa !== '' ? Number(formData.cgpa) : null,
        previousQualification: formData.previousQualification.trim(),
        skills,
        preferredRole: formData.preferredRole.trim(),
        preferredLocation: formData.preferredLocation.trim(),
        preferredWorkMode: formData.preferredWorkMode
      };

      const res = await api.put('/profile', payload);
      updateUserState(res.data?.data?.user);
      toast.success(res.data?.message || 'Profile updated successfully!');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to save profile changes.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleResumeSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Invalid file format. Only PDF (.pdf) resumes are accepted.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File is too large. Maximum resume size is 5 MB.');
      return;
    }

    const uploadData = new FormData();
    uploadData.append('resume', file);

    setUploadingResume(true);
    try {
      const res = await api.post('/profile/resume', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      updateUserState(res.data?.data?.user);
      toast.success(res.data?.message || 'Resume uploaded successfully!');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to upload resume.'));
    } finally {
      setUploadingResume(false);
    }
  };

  const handleDownloadResume = async () => {
    if (!user?.resume?.filename) return;
    try {
      const res = await api.get('/profile/resume/download', { responseType: 'blob' });
      const blobUrl = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', user.resume.originalName || 'resume.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to download resume.'));
    }
  };

  const handleConfirmDeleteResume = async () => {
    setDeletingResume(true);
    try {
      const res = await api.delete('/profile/resume');
      updateUserState(res.data?.data?.user);
      toast.success(res.data?.message || 'Resume removed.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to remove resume.'));
    } finally {
      setDeletingResume(false);
      setDeleteResumeModal(false);
    }
  };

  const handleAvatarSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Only JPG, PNG, or WEBP images are allowed.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Profile picture must be under 2 MB.');
      return;
    }

    const uploadData = new FormData();
    uploadData.append('avatar', file);

    setUploadingAvatar(true);
    try {
      const res = await api.post('/profile/avatar', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      updateUserState(res.data?.data?.user);
      toast.success('Profile picture updated!');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to upload profile picture.'));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setUploadingAvatar(true);
    try {
      const res = await api.delete('/profile/avatar');
      updateUserState(res.data?.data?.user);
      toast.info('Profile picture removed.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to remove profile picture.'));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const completion = user?.profileCompletion || {
    percentage: 0,
    completedCount: 0,
    totalCount: 16,
    missingFields: []
  };

  const avatarSrc = user?.profilePicture
    ? user.profilePicture.startsWith('http')
      ? user.profilePicture
      : `${SERVER_ORIGIN}${user.profilePicture}`
    : '';

  const initials = (user?.name || 'ST')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const availableSuggestions = SUGGESTED_SKILLS.filter(
    (s) => !skills.some((added) => added.toLowerCase() === s.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Profile Completion Card */}
        <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-navy-900">Profile Completion</h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200">
                  {completion.percentage}%
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {completion.completedCount} of {completion.totalCount} key placement profile fields completed
              </p>
            </div>

            {completion.percentage === 100 && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                <CheckCircle2 className="h-4 w-4" />
                Placement Ready Profile
              </div>
            )}
          </div>

          <div className="mt-4 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-royal-600 transition-all duration-300"
              style={{ width: `${completion.percentage}%` }}
            />
          </div>

          {completion.missingFields?.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-slate-500 mr-1">Still missing:</span>
              {completion.missingFields.map((field) => (
                <span
                  key={field}
                  className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200"
                >
                  {field}
                </span>
              ))}
            </div>
          )}
        </section>

        <form onSubmit={handleSaveProfile} className="space-y-6">
          {/* Personal Information */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <div className="p-2 rounded-xl bg-blue-50 text-royal-700">
                <User className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-navy-900">Personal Information</h3>
                <p className="text-xs text-slate-500">Your identity and contact details</p>
              </div>
            </div>

            {/* Profile Picture Upload */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={user?.name}
                  className="h-16 w-16 rounded-2xl object-cover border border-slate-200"
                />
              ) : (
                <div className="h-16 w-16 rounded-2xl bg-navy-900 text-white flex items-center justify-center text-lg font-bold">
                  {initials}
                </div>
              )}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAvatarSelect}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingAvatar}
                    onClick={() => avatarInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    {uploadingAvatar ? 'Uploading...' : 'Upload Photo'}
                  </button>
                  {user?.profilePicture && (
                    <button
                      type="button"
                      disabled={uploadingAvatar}
                      onClick={handleRemoveAvatar}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-500">
                  Optional. JPG, PNG or WEBP up to 2 MB.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  id="prof-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-royal-600"
                />
              </div>

              <div>
                <label htmlFor="prof-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  id="prof-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  disabled
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label htmlFor="prof-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Phone Number
                </label>
                <input
                  id="prof-phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 9876543210"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-royal-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="prof-city" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    City
                  </label>
                  <input
                    id="prof-city"
                    name="city"
                    type="text"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="e.g., Bengaluru"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-royal-600"
                  />
                </div>
                <div>
                  <label htmlFor="prof-state" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    State
                  </label>
                  <input
                    id="prof-state"
                    name="state"
                    type="text"
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="e.g., Karnataka"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-royal-600"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Academic Information */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <div className="p-2 rounded-xl bg-sky-50 text-sky-700">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-navy-900">Academic Information</h3>
                <p className="text-xs text-slate-500">
                  Used to verify eligibility criteria like minimum CGPA
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="md:col-span-2 lg:col-span-1">
                <label htmlFor="prof-college" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  College Name *
                </label>
                <input
                  id="prof-college"
                  name="college"
                  type="text"
                  value={formData.college}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-royal-600"
                />
              </div>

              <div>
                <label htmlFor="prof-course" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Degree / Course
                </label>
                <input
                  id="prof-course"
                  name="course"
                  type="text"
                  value={formData.course}
                  onChange={handleChange}
                  placeholder="MCA"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-royal-600"
                />
              </div>

              <div>
                <label htmlFor="prof-semester" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Current Semester
                </label>
                <select
                  id="prof-semester"
                  name="semester"
                  value={formData.semester}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:border-royal-600"
                >
                  {[1, 2, 3, 4, 5, 6].map((sem) => (
                    <option key={sem} value={String(sem)}>
                      Semester {sem}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="prof-grad-year" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Graduation Year
                </label>
                <input
                  id="prof-grad-year"
                  name="graduationYear"
                  type="number"
                  min="2020"
                  max="2035"
                  value={formData.graduationYear}
                  onChange={handleChange}
                  placeholder="e.g., 2028"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-royal-600"
                />
              </div>

              <div>
                <label htmlFor="prof-cgpa" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Current CGPA (out of 10)
                </label>
                <input
                  id="prof-cgpa"
                  name="cgpa"
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  value={formData.cgpa}
                  onChange={handleChange}
                  placeholder="e.g., 8.4"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-royal-600"
                />
              </div>

              <div>
                <label htmlFor="prof-prev-qual" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Previous Qualification
                </label>
                <input
                  id="prof-prev-qual"
                  name="previousQualification"
                  type="text"
                  value={formData.previousQualification}
                  onChange={handleChange}
                  placeholder="e.g., BCA (82%)"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-royal-600"
                />
              </div>
            </div>
          </section>

          {/* Technical Skills */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-base font-bold text-navy-900">Skills</h3>
              <p className="text-xs text-slate-500">
                Add any technical or domain skills — you can enter custom skills or pick from suggestions below
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill(skillInput);
                  }
                }}
                placeholder="Type a skill (e.g., TypeScript, Docker, Spring Boot)..."
                aria-label="Add custom skill"
                className="flex-1 px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-royal-600"
              />
              <button
                type="button"
                onClick={() => handleAddSkill(skillInput)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-navy-900 hover:bg-navy-800 text-white transition-colors"
              >
                <Plus className="h-4 w-4" />
                Add Skill
              </button>
            </div>

            {skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-50 text-royal-700 border border-blue-200"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="p-0.5 rounded-full hover:bg-blue-200/70 transition-colors"
                      aria-label={`Remove ${skill}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">No skills added yet.</p>
            )}

            {availableSuggestions.length > 0 && (
              <div className="pt-2">
                <p className="text-xs font-medium text-slate-500 mb-2">Quick suggestions:</p>
                <div className="flex flex-wrap gap-1.5">
                  {availableSuggestions.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => handleAddSkill(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                    >
                      <Plus className="h-3 w-3" />
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Career Preferences */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-navy-900">Career Preferences</h3>
                <p className="text-xs text-slate-500">
                  Used to personalize your recommended opportunities
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="prof-role" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Preferred Job Role
                </label>
                <input
                  id="prof-role"
                  name="preferredRole"
                  type="text"
                  value={formData.preferredRole}
                  onChange={handleChange}
                  placeholder="e.g., Full Stack Developer"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-royal-600"
                />
              </div>

              <div>
                <label htmlFor="prof-pref-loc" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Preferred Location
                </label>
                <input
                  id="prof-pref-loc"
                  name="preferredLocation"
                  type="text"
                  value={formData.preferredLocation}
                  onChange={handleChange}
                  placeholder="e.g., Bengaluru or Remote"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-royal-600"
                />
              </div>

              <div>
                <label htmlFor="prof-pref-mode" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Preferred Work Mode
                </label>
                <select
                  id="prof-pref-mode"
                  name="preferredWorkMode"
                  value={formData.preferredWorkMode}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:border-royal-600"
                >
                  <option value="">Select work mode</option>
                  <option value="Any">Any</option>
                  <option value="On-site">On-site</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
            </div>
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-royal-600 hover:bg-royal-700 text-white shadow-sm transition-colors disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>

        {/* Resume Management */}
        <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <div className="p-2 rounded-xl bg-cyan-50 text-cyan-700">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-navy-900">Resume Management</h3>
              <p className="text-xs text-slate-500">
                Upload your latest resume in PDF format (max 5 MB)
              </p>
            </div>
          </div>

          <input
            ref={resumeInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleResumeSelect}
            className="hidden"
          />

          {user?.resume?.filename ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-slate-50 border border-slate-200 p-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-11 w-11 rounded-xl bg-royal-600 text-white flex items-center justify-center shrink-0">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {user.resume.originalName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatFileSize(user.resume.size)} • Uploaded{' '}
                    {formatDate(user.resume.uploadedAt)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadResume}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
                <button
                  type="button"
                  disabled={uploadingResume}
                  onClick={() => resumeInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-royal-600 hover:bg-royal-700 text-white transition-colors disabled:opacity-60"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingResume ? 'Uploading...' : 'Replace'}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteResumeModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center">
              <Upload className="h-10 w-10 text-slate-400 mx-auto" />
              <h4 className="mt-3 text-sm font-semibold text-slate-900">
                No resume uploaded yet
              </h4>
              <p className="mt-1 text-xs text-slate-500">
                Accepted format: PDF (.pdf) up to 5 MB
              </p>
              <button
                type="button"
                disabled={uploadingResume}
                onClick={() => resumeInputRef.current?.click()}
                className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-royal-600 hover:bg-royal-700 text-white transition-colors disabled:opacity-60"
              >
                <Upload className="h-4 w-4" />
                {uploadingResume ? 'Uploading PDF...' : 'Upload PDF Resume'}
              </button>
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        isOpen={deleteResumeModal}
        title="Remove Uploaded Resume"
        message="Are you sure you want to permanently remove your uploaded PDF resume from your Placement Pro profile?"
        confirmLabel="Remove Resume"
        variant="danger"
        isLoading={deletingResume}
        onConfirm={handleConfirmDeleteResume}
        onCancel={() => setDeleteResumeModal(false)}
      />
    </DashboardLayout>
  );
}
