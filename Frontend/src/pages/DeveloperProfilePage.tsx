import React, { useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import {
  ArrowLeft,
  FolderGit2,
  Code2,
  FileText,
  ExternalLink,
  Download,
  UserX,
} from 'lucide-react';
import { UserAvatar } from '#/components/ui/userAvatar';
import { INITIAL_DEVELOPERS } from '#/pages/ExploreDevelopersPage';
import type { DeveloperProfile } from '#/types/profile.types';

interface ProfileLocationState {
  developer?: DeveloperProfile;
}

const DeveloperProfilePage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const pageRef = useRef<HTMLDivElement | null>(null);

  const stateDeveloper = (location.state as ProfileLocationState | null)
    ?.developer;

  // Replace with your TanStack Query hook: useDeveloperProfile(username)
  const developer: DeveloperProfile | undefined =
    stateDeveloper ||
    INITIAL_DEVELOPERS.find(
      (d) => d.username.toLowerCase() === (username ?? '').toLowerCase()
    );

  useEffect(() => {
    if (!developer) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.profile-block',
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, [developer]);

  if (!developer) {
    return (
      <div className="max-w-3xl mx-auto py-20 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-[#131020] border border-white/[0.08] flex items-center justify-center mx-auto text-zinc-500">
          <UserX className="w-6 h-6" />
        </div>
        <h1 className="text-lg font-bold text-white">Developer not found</h1>
        <p className="text-xs text-zinc-400">
          We couldn&apos;t find a profile for @{username}.
        </p>
        <button
          type="button"
          onClick={() => navigate('/explore')}
          className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-semibold text-white cursor-pointer"
        >
          Back to Explore Developers
        </button>
      </div>
    );
  }

  return (
    <div ref={pageRef} className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Back Button */}
      <button
        type="button"
        onClick={() => navigate('/explore')}
        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#0d0b16] border border-white/[0.08] text-xs font-medium text-zinc-300 hover:text-white hover:border-purple-500/45 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5 text-purple-400" />
        <span>Back to Explore Developers</span>
      </button>

      {/* Hero Profile Card */}
      <section className="profile-block rounded-3xl bg-[#0d0b16] border border-purple-500/30 overflow-hidden shadow-[0_14px_40px_rgba(0,0,0,0.45)]">
        {/* Cover Background Banner */}
        <div
          className={`relative h-44 sm:h-52 w-full bg-gradient-to-r ${
            developer.bannerGradient ||
            'from-purple-700/40 via-fuchsia-600/25 to-indigo-700/35'
          } border-b border-white/[0.06]`}
        >
          {developer.coverImageUrl && (
            <img
              src={developer.coverImageUrl}
              alt={`${developer.displayName} background`}
              className="w-full h-full object-cover"
            />
          )}
        </div>

        {/* Identity Body */}
        <div className="px-6 sm:px-8 pb-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 mb-5">
            <div className="inline-block p-1 rounded-full bg-gradient-to-tr from-purple-500 via-fuchsia-500 to-indigo-500 shadow-[0_0_26px_rgba(168,85,247,0.5)] self-start">
              <UserAvatar
                src={developer.avatarUrl}
                name={developer.displayName}
                size="md"
                className="w-24 h-24 text-2xl ring-[#0d0b16]"
              />
            </div>

            {/* Projects Count Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#131020] border border-purple-500/30 self-start sm:self-auto">
              <FolderGit2 className="w-4 h-4 text-purple-400" />
              <div>
                <div className="text-base font-extrabold text-white leading-none">
                  {developer.projectsCount}
                </div>
                <div className="text-[10px] text-zinc-400 mt-0.5">
                  Projects Built
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {developer.displayName}
            </h1>
            <p className="text-sm font-mono text-purple-300">
              @{developer.username}
            </p>
            <p className="text-sm sm:text-base font-semibold text-zinc-200 pt-1">
              {developer.headline}
            </p>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-2xl pt-1">
              {developer.bio}
            </p>
          </div>
        </div>
      </section>

      {/* Full Tech Stack */}
      <section className="profile-block rounded-3xl bg-[#0d0b16] border border-white/[0.08] p-6 sm:p-7 space-y-4">
        <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Code2 className="w-4 h-4 text-purple-400" />
            <span>Tech Stack</span>
          </h2>
          <span className="text-xs text-zinc-500">
            {developer.techStack.length} technologies
          </span>
        </div>

        {developer.techStack.length === 0 ? (
          <p className="text-xs text-zinc-500">No tech stack added yet.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {developer.techStack.map((tech) => (
              <span
                key={tech}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-purple-500/15 text-purple-200 border border-purple-500/30"
              >
                {tech}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Resume Viewer / Download Section */}
      <section className="profile-block rounded-3xl bg-[#0d0b16] border border-white/[0.08] p-6 sm:p-7 space-y-4">
        <div className="border-b border-white/[0.06] pb-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-purple-400" />
            <span>Resume</span>
          </h2>
        </div>

        {developer.resumeUrl ? (
          <div className="p-4 sm:p-5 rounded-2xl bg-[#131020] border border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-300 shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">
                  {developer.resumeFileName || `${developer.username}_resume.pdf`}
                </p>
                <p className="text-xs text-zinc-400">PDF Document</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <a
                href={developer.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-[0_0_18px_rgba(168,85,247,0.45)] hover:brightness-110 inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>View Resume</span>
              </a>

              <a
                href={developer.resumeUrl}
                download={
                  developer.resumeFileName || `${developer.username}_resume.pdf`
                }
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-zinc-200 inline-flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-purple-400" />
                <span>Download</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-[#131020]/70 border border-dashed border-white/[0.08] py-8 text-center">
            <p className="text-xs text-zinc-500">
              @{developer.username} hasn&apos;t uploaded a resume yet.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

export default DeveloperProfilePage;