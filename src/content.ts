import {
  siBlender,
  siBluesky,
  siCplusplus,
  siFfmpeg,
  siFreedesktopdotorg,
  siGit,
  siGithub,
  siJavascript,
  siLinux,
  siNextdotjs,
  siOpengl,
  siPython,
  siReact,
  siRust,
  siTypescript,
  siVulkan,
  siX,
  type SimpleIcon,
} from "simple-icons";

export const githubUser = "rajaryan2007";
const github = `https://github.com/${githubUser}`;
export const email = "rajaryan1492007@gmail.com";
const freedesktop = "https://gitlab.freedesktop.org/rajaryan1492007";
const blender = "https://projects.blender.org/rajaryan-2";
export const avatar = "https://avatars.githubusercontent.com/u/216435834?v=4&s=192";

export const socials: { name: string; href: string; icon: SimpleIcon }[] = [
  { name: "GitHub", href: github, icon: siGithub },
  { name: "freedesktop.org GitLab", href: freedesktop, icon: siFreedesktopdotorg },
  { name: "Blender Projects", href: blender, icon: siBlender },
  { name: "Bluesky", href: "https://bsky.app/profile/raj-aryan.bsky.social", icon: siBluesky },
  { name: "X", href: "https://x.com/aryan35036", icon: siX },
];

export interface Contribution {
  name: string;
  area: string;
  text: string;
  href: string;
  icon: SimpleIcon;
}

export const openSource: Contribution[] = [
  {
    name: "Mesa",
    area: "Vulkan",
    text: "Open-source graphics drivers",
    href: freedesktop,
    icon: siFreedesktopdotorg,
  },
  {
    name: "Blender",
    area: "EEVEE · Viewport",
    text: "Real-time renderer and viewport",
    href: blender,
    icon: siBlender,
  },
];

export const skills: { name: string; icon: SimpleIcon }[] = [
  { name: "C++", icon: siCplusplus },
  { name: "Vulkan", icon: siVulkan },
  { name: "OpenGL", icon: siOpengl },
  { name: "Rust", icon: siRust },
  { name: "Python", icon: siPython },
  { name: "FFmpeg", icon: siFfmpeg },
  { name: "Linux", icon: siLinux },
  { name: "TypeScript", icon: siTypescript },
  { name: "JavaScript", icon: siJavascript },
  { name: "React", icon: siReact },
  { name: "Next.js", icon: siNextdotjs },
  { name: "Git", icon: siGit },
];
