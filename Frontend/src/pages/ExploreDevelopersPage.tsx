import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import gsap from 'gsap';
import {
  Search,
  Sparkles,
  FolderGit2,
  ArrowUpRight,
  Users,
  FileText,
} from 'lucide-react';
import { UserAvatar } from '#/components/ui/userAvatar';
import type { DeveloperProfile } from '#/types/profile.types';

interface OutletContextType {
  globalSearch?: string;
}

const SKILL_FILTERS = [
  'All',
  'TypeScript',
  'React',
  'Node.js',
  'MongoDB',
  'Docker',
  'Next.js',
  'Java',
];

// Replace with your TanStack Query hook (e.g. useExploreDevelopers)
export const INITIAL_DEVELOPERS: DeveloperProfile[] = [
  {
    _id: 'u-1',
    username: 'jadon-sann',
    displayName: 'Jadon Sann',
    headline: 'Full-Stack Systems & Socket.io Architect',
    bio: 'Building real-time collaboration tools, Express APIs, and Dockerized developer platforms.',
    avatarUrl: null,
    coverImageUrl: null,
    bannerGradient: 'from-purple-700/40 via-fuchsia-600/25 to-indigo-700/35',
    techStack: ['TypeScript', 'Node.js', 'MongoDB', 'Docker', 'Redis', 'Express'],
    projectsCount: 14,
    resumeUrl: '/sample-resume.pdf',
    resumeFileName: 'Jadon_Sann_Resume.pdf',
  },
  {
    _id: 'u-2',
    username: 'sena-shae',
    displayName: 'Sena Shae',
    headline: 'Frontend & Creative GSAP Engineer',
    bio: 'Designing dark-mode developer workspaces, SVG motion kits, and accessible React interfaces.',
    avatarUrl: null,
    coverImageUrl: null,
    bannerGradient: 'from-indigo-700/40 via-purple-600/25 to-cyan-600/30',
    techStack: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'GSAP'],
    projectsCount: 9,
    resumeUrl: '/sample-resume.pdf',
    resumeFileName: 'Sena_Shae_Resume.pdf',
  },
  {
    _id: 'u-3',
    username: 'alex-chen',
    displayName: 'Alex Chen',
    headline: 'Backend & Cloud Infrastructure Developer',
    bio: 'Focused on high-throughput REST services, AWS S3 upload pipelines, and clean database schemas.',
    avatarUrl: null,
    coverImageUrl: null,
    bannerGradient: 'from-emerald-600/30 via-teal-600/25 to-indigo-700/35',
    techStack: ['Node.js', 'Docker', 'MongoDB', 'Java', 'Spring Boot', 'AWS'],
    projectsCount: 11,
    resumeUrl: null,
    resumeFileName: null,
  },
];

const ExploreDevelopersPage: React.FC = () => {
  const navigate = useNavigate();
  const outletContext = useOutletContext<OutletContextType | undefined>();
  const globalSearch = outletContext?.globalSearch ?? '';

  const [localSearch, setLocalSearch] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('All');

  const pageRef = useRef<HTMLDivElement | null>(null);

  const queryText = (localSearch || globalSearch).trim().toLowerCase();

  const filteredDevelopers = useMemo(() => {
    return INITIAL_DEVELOPERS.filter((dev) => {
      const matchesSkill =
        selectedSkill === 'All' ||
        dev.techStack.some(
          (s:any) => s.toLowerCase() === selectedSkill.toLowerCase()
        );
      const matchesQuery =
        !queryText ||
        dev.displayName.toLowerCase().includes(queryText) ||
        dev.username.toLowerCase().includes(queryText) ||
        dev.headline.toLowerCase().includes(queryText) ||
        dev.techStack.some((s:any) => s.toLowerCase().includes(queryText));

      return matchesSkill && matchesQuery;
    });
  }, [selectedSkill, queryText]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.explore-card',
        { y: 18, opacity: 0, scale: 0.98 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.42,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,scale',
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, [selectedSkill]);

  return (
    <div ref={pageRef} className="space-y-6 pb-10">
      {/* Header Banner */}
      <section className="relative rounded-3xl bg-gradient-to-br from-[#140f26] via-[#0d0b18] to-[#090812] border border-purple-500/30 p-6 sm:p-7 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-64 h-64 rounded-full bg-purple-600/20 blur-3xl"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-[11px] font-semibold text-purple-300 mb-2">
              <Sparkles className="w-3 h-3 text-purple-400" />
              <span>Developer Community</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Explore Developers
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              Browse developer profiles, inspect their tech stack, projects, and resumes.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search @username, name, or stack..."
              className="w-full rounded-2xl bg-[#090710]/90 border border-white/[0.09] pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/60 transition-colors"
            />
          </div>
        </div>

        {/* Skill Filter Pills */}
        <div className="relative z-10 flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-white/[0.06]">
          {SKILL_FILTERS.map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => setSelectedSkill(skill)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                selectedSkill === skill
                  ? 'bg-purple-600 text-white border-purple-400 shadow-[0_0_16px_rgba(168,85,247,0.45)]'
                  : 'bg-[#110e1c] text-zinc-400 border-white/[0.07] hover:text-white hover:border-purple-500/40'
              }`}
            >
              {skill}
            </button>
          ))}
        </div>
      </section>

      {/* Profile Cards Grid */}
      {filteredDevelopers.length === 0 ? (
        <div className="rounded-3xl bg-[#0d0b16] border border-white/[0.07] py-16 text-center space-y-2">
          <Users className="w-8 h-8 text-zinc-600 mx-auto" />
          <p className="text-sm font-semibold text-white">No developers matched</p>
          <p className="text-xs text-zinc-400">
            Try clearing your search or choosing another tech stack filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDevelopers.map((dev) => {
            const visibleStack = dev.techStack.slice(0, 5);
            const extraCount = Math.max(dev.techStack.length - 5, 0);

            return (
              <div
                key={dev._id}
                onClick={() =>
                  navigate(`/u/${dev.username}`, { state: { developer: dev } })
                }
                className="explore-card group relative rounded-3xl bg-[#0d0b16] border border-white/[0.08] hover:border-purple-500/55 overflow-hidden flex flex-col justify-between transition-[border-color,box-shadow,transform] duration-300 shadow-[0_12px_36px_rgba(0,0,0,0.45)] hover:shadow-[0_0_34px_rgba(139,92,246,0.22)] hover:-translate-y-1 cursor-pointer"
              >
                {/* Cover Banner (Custom Image or Gradient Fallback) */}
                <div
                  className={`relative h-24 bg-gradient-to-r ${
                    dev.bannerGradient ||
                    'from-purple-700/40 via-fuchsia-600/25 to-indigo-700/35'
                  } border-b border-white/[0.06]`}
                >
                  {dev.coverImageUrl && (
                    <img
                      src={dev.coverImageUrl}
                      alt={`${dev.displayName} banner`}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                {/* Avatar & Identity */}
                <div className="px-6 pb-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-end justify-between -mt-8 mb-3">
                      <div className="p-0.5 rounded-full bg-gradient-to-tr from-purple-500 via-fuchsia-500 to-indigo-500 shadow-[0_0_20px_rgba(168,85,247,0.45)]">
                        <UserAvatar
                          src={dev.avatarUrl}
                          name={dev.displayName}
                          size="md"
                          className="w-14 h-14 text-base ring-[#0d0b16]"
                        />
                      </div>

                      {dev.resumeUrl && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-purple-500/15 text-purple-200 border border-purple-500/30">
                          <FileText className="w-3 h-3 text-purple-400" />
                          Resume
                        </span>
                      )}
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-white truncate">
                      {dev.displayName}
                    </h2>
                    <p className="text-xs font-mono text-purple-300/90">
                      @{dev.username}
                    </p>

                    <p className="text-xs font-medium text-zinc-200 mt-2">
                      {dev.headline}
                    </p>
                    <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                      {dev.bio}
                    </p>

                    {/* Tech Stack */}
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {visibleStack.map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-purple-500/15 text-purple-200 border border-purple-500/25"
                        >
                          {skill}
                        </span>
                      ))}
                      {extraCount > 0 && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white/[0.05] text-zinc-400">
                          +{extraCount}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Footer: Projects Count + View Profile */}
                  <div className="mt-5 pt-4 border-t border-white/[0.06] flex items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#131020] border border-white/[0.06]">
                      <FolderGit2 className="w-3.5 h-3.5 text-purple-400" />
                      <span className="text-xs font-bold text-white">
                        {dev.projectsCount}
                      </span>
                      <span className="text-[11px] text-zinc-400">Projects</span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-purple-300 group-hover:text-purple-200 transition-colors">
                      <span>View Profile</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ExploreDevelopersPage;