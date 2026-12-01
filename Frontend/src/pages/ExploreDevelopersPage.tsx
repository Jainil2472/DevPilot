import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import gsap from 'gsap';
import {
  Search,
  Sparkles,
  UserPlus,
  UserCheck,
  MessageSquare,
  FolderGit2,
  ShieldCheck,
  ArrowUpRight,
  Users,
} from 'lucide-react';
import { UserAvatar } from '#/components/ui/userAvatar';

interface OutletContextType {
  globalSearch?: string;
}

export interface ExploreDeveloperCard {
  _id: string;
  username: string;
  fullName: string;
  headline: string;
  bio: string;
  avatarUrl?: string | null;
  bannerGradient: string;
  skills: string[];
  projectsCount: number;
  followersCount: number;
  isVerified?: boolean;
  isAvailable?: boolean;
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

// Replace with your TanStack Query hook (e.g. useExploreUsers)
const INITIAL_DEVELOPERS: ExploreDeveloperCard[] = [
  {
    _id: 'u-1',
    username: 'jadon-sann',
    fullName: 'Jadon Sann',
    headline: 'Full-Stack Systems & Socket.io Architect',
    bio: 'Building real-time collaboration tools, Express APIs, and Dockerized developer platforms.',
    avatarUrl: null,
    bannerGradient: 'from-purple-700/40 via-fuchsia-600/25 to-indigo-700/35',
    skills: ['TypeScript', 'Node.js', 'MongoDB', 'Docker'],
    projectsCount: 14,
    followersCount: 128,
    isVerified: true,
    isAvailable: true,
  },
  {
    _id: 'u-2',
    username: 'sena-shae',
    fullName: 'Sena Shae',
    headline: 'Frontend & Creative GSAP Engineer',
    bio: 'Designing dark-mode developer workspaces, SVG motion kits, and accessible React interfaces.',
    avatarUrl: null,
    bannerGradient: 'from-indigo-700/40 via-purple-600/25 to-cyan-600/30',
    skills: ['React', 'TypeScript', 'Next.js'],
    projectsCount: 9,
    followersCount: 94,
    isVerified: true,
    isAvailable: true,
  },
  {
    _id: 'u-3',
    username: 'alex-chen',
    fullName: 'Alex Chen',
    headline: 'Backend & Cloud Infrastructure Developer',
    bio: 'Focused on high-throughput REST services, AWS S3 upload pipelines, and clean database schemas.',
    avatarUrl: null,
    bannerGradient: 'from-emerald-600/30 via-teal-600/25 to-indigo-700/35',
    skills: ['Node.js', 'Docker', 'MongoDB', 'Java'],
    projectsCount: 11,
    followersCount: 76,
    isVerified: false,
    isAvailable: false,
  },
];

const ExploreDevelopersPage: React.FC = () => {
  const navigate = useNavigate();
  const outletContext = useOutletContext<OutletContextType | undefined>();
  const globalSearch = outletContext?.globalSearch ?? '';

  const [localSearch, setLocalSearch] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('All');
  const [followedIds, setFollowedIds] = useState<string[]>([]);

  const pageRef = useRef<HTMLDivElement | null>(null);

  const queryText = (localSearch || globalSearch).trim().toLowerCase();

  const filteredDevelopers = useMemo(() => {
    return INITIAL_DEVELOPERS.filter((dev) => {
      const matchesSkill =
        selectedSkill === 'All' || dev.skills.includes(selectedSkill);
      const matchesQuery =
        !queryText ||
        dev.fullName.toLowerCase().includes(queryText) ||
        dev.username.toLowerCase().includes(queryText) ||
        dev.headline.toLowerCase().includes(queryText) ||
        dev.skills.some((s) => s.toLowerCase().includes(queryText));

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

  const handleToggleFollow = (e: React.MouseEvent, devId: string) => {
    e.stopPropagation();
    setFollowedIds((prev) =>
      prev.includes(devId) ? prev.filter((id) => id !== devId) : [...prev, devId]
    );
  };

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
              Browse developer profiles, inspect their tech stack and public builds, and connect.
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

      {/* Instagram-Style Profile Cards Grid */}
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
            const isFollowing = followedIds.includes(dev._id);
            const displayFollowers = dev.followersCount + (isFollowing ? 1 : 0);

            return (
              <div
                key={dev._id}
                onClick={() => navigate(`/u/${dev.username}`)}
                className="explore-card group relative rounded-3xl bg-[#0d0b16] border border-white/[0.08] hover:border-purple-500/55 overflow-hidden flex flex-col justify-between transition-[border-color,box-shadow,transform] duration-300 shadow-[0_12px_36px_rgba(0,0,0,0.45)] hover:shadow-[0_0_34px_rgba(139,92,246,0.22)] hover:-translate-y-1 cursor-pointer"
              >
                {/* Cover Banner */}
                <div
                  className={`relative h-24 bg-gradient-to-r ${dev.bannerGradient} border-b border-white/[0.06]`}
                >
                  {dev.isAvailable && (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#090811]/80 backdrop-blur-md border border-emerald-500/40 text-[10px] font-semibold text-emerald-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Open to build
                    </span>
                  )}
                </div>

                {/* Avatar & Identity */}
                <div className="px-6 pb-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-end justify-between -mt-8 mb-3">
                      <div className="p-0.5 rounded-full bg-gradient-to-tr from-purple-500 via-fuchsia-500 to-indigo-500 shadow-[0_0_20px_rgba(168,85,247,0.45)]">
                        <UserAvatar
                          src={dev.avatarUrl}
                          name={dev.fullName}
                          size="md"
                          className="w-14 h-14 text-base ring-[#0d0b16]"
                        />
                      </div>

                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-purple-300 opacity-0 group-hover:opacity-100 transition-opacity">
                        <span>View Profile</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <h2 className="text-base sm:text-lg font-bold text-white truncate">
                        {dev.fullName}
                      </h2>
                      {dev.isVerified && (
                        <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0" />
                      )}
                    </div>

                    <p className="text-xs font-mono text-purple-300/90">
                      @{dev.username}
                    </p>

                    <p className="text-xs font-medium text-zinc-200 mt-2">
                      {dev.headline}
                    </p>
                    <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                      {dev.bio}
                    </p>

                    {/* Skills */}
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {dev.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-purple-500/15 text-purple-200 border border-purple-500/25"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Stats + Actions */}
                  <div className="mt-5 pt-4 border-t border-white/[0.06] space-y-3.5">
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="rounded-xl bg-[#131020] border border-white/[0.05] py-2">
                        <div className="text-sm font-extrabold text-white flex items-center justify-center gap-1">
                          <FolderGit2 className="w-3.5 h-3.5 text-purple-400" />
                          {dev.projectsCount}
                        </div>
                        <div className="text-[10px] text-zinc-500">Projects</div>
                      </div>
                      <div className="rounded-xl bg-[#131020] border border-white/[0.05] py-2">
                        <div className="text-sm font-extrabold text-white">
                          {displayFollowers}
                        </div>
                        <div className="text-[10px] text-zinc-500">Followers</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => handleToggleFollow(e, dev._id)}
                        className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
                          isFollowing
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                            : 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white border-transparent shadow-[0_0_16px_rgba(168,85,247,0.45)] hover:brightness-110'
                        }`}
                      >
                        {isFollowing ? (
                          <>
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Following</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>Follow</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate('/chats', {
                            state: { openPartner: dev.username },
                          });
                        }}
                        className="p-2 rounded-xl bg-[#151126] hover:bg-purple-600/25 text-purple-200 border border-purple-500/35 transition-colors cursor-pointer"
                        title={`Message ${dev.fullName}`}
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                    </div>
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