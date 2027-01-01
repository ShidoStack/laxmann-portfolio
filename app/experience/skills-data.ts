export type Skill = {
  name: string;
  mark: string;
  color: string;
};

export type SkillGroup = {
  id: string;
  label: string;
  skills: Skill[];
};

export type SkillCategory = {
  id: string;
  number: string;
  name: string;
  mark: string;
  color: string;
  groups?: SkillGroup[];
  skills?: Skill[];
};

const skill = (name: string, mark: string, color: string): Skill => ({name, mark, color});

export const skillCategories: SkillCategory[] = [
  {
    id: "full-stack",
    number: "01",
    name: "Full Stack Development",
    mark: "</>",
    color: "#ff632e",
    groups: [
      {
        id: "frontend",
        label: "Frontend",
        skills: [
          skill("HTML5", "5", "#e34f26"),
          skill("CSS3", "3", "#1572b6"),
          skill("JavaScript", "JS", "#f7df1e"),
          skill("TypeScript", "TS", "#3178c6"),
          skill("React", "⚛", "#149eca"),
          skill("Next.js", "N", "#171717"),
          skill("Angular", "A", "#dd0031"),
          skill("Tailwind CSS", "≈", "#06b6d4"),
        ],
      },
      {
        id: "creative-development",
        label: "Creative Development",
        skills: [
          skill("GSAP", "G", "#88ce02"),
          skill("Three.js", "3", "#111111"),
          skill("Framer Motion", "F", "#0055ff"),
        ],
      },
      {
        id: "backend-languages",
        label: "Backend & Languages",
        skills: [
          skill("Node.js", "JS", "#5fa04e"),
          skill("Express.js", "E", "#171717"),
          skill("Spring Boot", "S", "#6db33f"),
          skill("Go", "Go", "#00add8"),
          skill("Java", "J", "#ed8b00"),
          skill("Python", "Py", "#3776ab"),
          skill("C++", "C++", "#00599c"),
          skill("Haskell", "λ", "#5d4f85"),
        ],
      },
      {
        id: "databases-communication",
        label: "Databases & Communication",
        skills: [
          skill("PostgreSQL", "P", "#4169e1"),
          skill("MongoDB", "M", "#47a248"),
          skill("REST APIs", "API", "#e05a32"),
          skill("WebSockets", "↔", "#6842c2"),
        ],
      },
    ],
  },
  {
    id: "machine-learning",
    number: "02",
    name: "AI & Machine Learning",
    mark: "AI",
    color: "#3478c7",
    skills: [
      skill("NumPy", "N", "#4d77cf"),
      skill("Pandas", "Pd", "#150458"),
      skill("Matplotlib", "M", "#11557c"),
      skill("Seaborn", "S", "#4c72b0"),
      skill("Scikit-learn", "sk", "#f7931e"),
      skill("Jupyter Notebook", "J", "#f37626"),
      skill("Google Colab", "C", "#f9ab00"),
    ],
  },
  {
    id: "automation",
    number: "03",
    name: "AI & Automation",
    mark: "↯",
    color: "#d95870",
    skills: [
      skill("n8n", "n8n", "#ea4b71"),
      skill("Make", "M", "#6d00cc"),
      skill("Zapier", "Z", "#ff4f00"),
      skill("MCP", "MCP", "#4b5563"),
      skill("GitHub Actions", "↗", "#2088ff"),
      skill("API Integration", "API", "#e05a32"),
    ],
  },
  {
    id: "tools-creative",
    number: "04",
    name: "Tools & Creative Stack",
    mark: "✳",
    color: "#ea7620",
    skills: [
      skill("Git", "◇", "#f05032"),
      skill("GitHub", "GH", "#181717"),
      skill("Cursor", "C", "#171717"),
      skill("Codex", "C", "#10a37f"),
      skill("Claude Code", "C", "#d97757"),
      skill("Antigravity", "A", "#4285f4"),
      skill("Blender", "B", "#ea7600"),
      skill("Figma", "F", "#f24e1e"),
    ],
  },
];

export const totalSkillCount = skillCategories.reduce(
  (total, category) => total + (category.skills?.length ?? category.groups?.reduce((sum, group) => sum + group.skills.length, 0) ?? 0),
  0,
);

