import { ParsedResumeData } from '@/components/ParsedResult';

const skillKeywords = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Ruby', 'PHP', 'Swift', 'Kotlin',
  'React', 'Angular', 'Vue', 'Node.js', 'Express', 'Django', 'Flask', 'Spring', 'Laravel',
  'HTML', 'CSS', 'SASS', 'LESS', 'Tailwind',
  'SQL', 'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Oracle',
  'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Jenkins', 'Git', 'GitHub', 'GitLab',
  'Machine Learning', 'AI', 'TensorFlow', 'PyTorch', 'Scikit-learn',
  'REST API', 'GraphQL', 'Microservices', 'Agile', 'Scrum',
  'Linux', 'Unix', 'Windows Server',
];

const headingRegex = (labels: string[]) =>
  new RegExp(`^\\s*(?:${labels.map((label) => label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\s*:?\\s*$`, 'i');

function extractSection(text: string, labels: string[]): string | null {
  const lines = text.split('\n');
  const startRegex = headingRegex(labels);
  let startIndex = -1;
  let endIndex = lines.length;

  for (let i = 0; i < lines.length; i++) {
    if (startRegex.test(lines[i])) {
      startIndex = i + 1;
      break;
    }
  }
  if (startIndex === -1) return null;

  for (let i = startIndex; i < lines.length; i++) {
    if (
      headingRegex([
        'experience',
        'professional experience',
        'work history',
        'education',
        'academic',
        'projects',
        'skills',
        'summary',
        'certifications',
      ]).test(lines[i])
    ) {
      endIndex = i;
      break;
    }
  }
  return lines.slice(startIndex, endIndex).join('\n').trim();
}

function parseEducation(section: string | null) {
  if (!section) return [];
  return section
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const yearMatch = line.match(/\b(20\d{2}|19\d{2})\b/);
      return {
        degree: line.split('-')[0]?.trim() || line,
        institution: line.split('-')[1]?.trim() || '',
        year: yearMatch?.[0] || '',
      };
    })
    .slice(0, 5);
}

function parseExperience(section: string | null) {
  if (!section) return [];
  const entries = section.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
  return entries.slice(0, 5).map((block) => {
    const lines = block.split('\n').map((line) => line.trim()).filter(Boolean);
    const titleLine = lines[0] || '';
    const durationMatch = block.match(/\b(20\d{2}|19\d{2})(?:\s*[-–]\s*(?:Present|20\d{2}|19\d{2}))?\b/);
    const orgMatch = titleLine.split(' at ')[1] || lines[1] || '';
    const description = lines.slice(1).join(' ');
    return {
      role: titleLine.split(' at ')[0] || titleLine,
      org: orgMatch,
      duration: durationMatch?.[0] || '',
      description: description || '',
    };
  });
}

function parseProjects(section: string | null) {
  if (!section) return [];
  return section
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .slice(0, 4)
    .map((block) => {
      const [titleLine, ...rest] = block.split('\n');
      const techMatch = block.match(/(React|Node|Python|AWS|Azure|Docker|PostgreSQL|MongoDB|Next\.js)/gi);
      return {
        name: titleLine || 'Project',
        description: rest.join(' ') || '',
        technologies: techMatch ? Array.from(new Set(techMatch)) : [],
      };
    });
}

export function parseResumeText(text: string): ParsedResumeData {
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);

  const emailMatch = text.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/);
  const phoneMatch = text.match(/(\+?\d{1,3}[-.\s]?)?(\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}/);

  const nameCandidate = lines.find(
    (line) =>
      line.length > 3 &&
      line.length < 60 &&
      line.split(' ').length <= 5 &&
      !line.includes('@') &&
      !/\d/.test(line)
  );

  const foundSkills = Array.from(
    new Set(
      skillKeywords.filter((skill) => {
        const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        return regex.test(text);
      })
    )
  );

  const educationSection = extractSection(text, ['education', 'academics', 'qualification']);
  const experienceSection = extractSection(text, ['experience', 'professional experience', 'work history']);
  const projectsSection = extractSection(text, ['projects', 'project work', 'portfolio']);

  return {
    name: nameCandidate || '',
    phone: phoneMatch?.[0] || '',
    email: emailMatch?.[0] || '',
    skills: foundSkills,
    experience: parseExperience(experienceSection),
    education: parseEducation(educationSection),
    projects: parseProjects(projectsSection),
  };
}

