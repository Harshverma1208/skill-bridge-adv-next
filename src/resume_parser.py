"""
Resume Parser - Extract structured data from resumes
=====================================================

This module handles:
- Text extraction from PDFs
- Personal information extraction
- Skills extraction
- Experience parsing
- Education extraction

Usage:
    parser = ResumeParser()
    result = parser.parse("resume_text_here")
"""

import re
from typing import Dict, List, Optional
from dataclasses import dataclass, asdict


@dataclass
class PersonalInfo:
    """Personal information structure"""
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    portfolio: Optional[str] = None


@dataclass
class Experience:
    """Work experience structure"""
    role: str
    company: str
    duration: str
    location: Optional[str] = None
    description: List[str] = None
    
    def __post_init__(self):
        if self.description is None:
            self.description = []


@dataclass
class Education:
    """Education structure"""
    degree: str
    institution: str
    year: Optional[str] = None
    gpa: Optional[str] = None
    field: Optional[str] = None


@dataclass
class Skills:
    """Skills categorization"""
    technical: List[str]
    soft: List[str]
    tools: List[str]
    languages: List[str]
    
    def all_skills(self) -> List[str]:
        """Get all skills combined"""
        return self.technical + self.soft + self.tools + self.languages


class ResumeParser:
    """
    Main parser class for extracting structured data from resumes
    """
    
    # Regex patterns for extraction
    EMAIL_PATTERN = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
    PHONE_PATTERN = r'(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}'
    LINKEDIN_PATTERN = r'(?:linkedin\.com/in/|linkedin\.com/pub/)[\w-]+'
    GITHUB_PATTERN = r'(?:github\.com/)[\w-]+'
    URL_PATTERN = r'https?://(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&/=]*)'
    
    # Skill databases
    TECHNICAL_SKILLS = {
        'python', 'java', 'javascript', 'typescript', 'c++', 'c#', 'ruby', 'go', 
        'rust', 'php', 'swift', 'kotlin', 'scala', 'perl', 'r', 'matlab',
        'react', 'angular', 'vue', 'svelte', 'node.js', 'express', 'nextjs',
        'django', 'flask', 'fastapi', 'spring', 'spring boot', 'hibernate',
        'tensorflow', 'pytorch', 'keras', 'scikit-learn', 'opencv',
        'pandas', 'numpy', 'scipy', 'matplotlib', 'seaborn',
        'sql', 'nosql', 'mongodb', 'postgresql', 'mysql', 'redis', 'cassandra',
        'elasticsearch', 'graphql', 'rest api', 'api', 'microservices',
        'html', 'css', 'sass', 'less', 'tailwind', 'bootstrap',
        'machine learning', 'deep learning', 'nlp', 'computer vision', 'ai',
        'data structures', 'algorithms', 'oop', 'functional programming',
        'unit testing', 'integration testing', 'tdd', 'bdd'
    }
    
    SOFT_SKILLS = {
        'leadership', 'communication', 'teamwork', 'collaboration',
        'problem solving', 'critical thinking', 'analytical', 'creativity',
        'time management', 'organization', 'adaptability', 'flexibility',
        'attention to detail', 'multitasking', 'decision making',
        'project management', 'agile', 'scrum', 'kanban',
        'presentation', 'public speaking', 'negotiation', 'conflict resolution',
        'mentoring', 'coaching', 'strategic thinking', 'innovation'
    }
    
    TOOLS = {
        'git', 'github', 'gitlab', 'bitbucket', 'svn',
        'docker', 'kubernetes', 'jenkins', 'circleci', 'travis ci',
        'aws', 'azure', 'gcp', 'google cloud', 'heroku', 'netlify',
        'terraform', 'ansible', 'puppet', 'chef',
        'jira', 'confluence', 'trello', 'asana', 'slack', 'teams',
        'vs code', 'visual studio', 'intellij', 'pycharm', 'eclipse',
        'jupyter', 'anaconda', 'postman', 'swagger',
        'tableau', 'power bi', 'looker', 'grafana', 'kibana',
        'webpack', 'babel', 'npm', 'yarn', 'maven', 'gradle'
    }
    
    LANGUAGES = {
        'english', 'spanish', 'french', 'german', 'mandarin', 'chinese',
        'hindi', 'arabic', 'japanese', 'korean', 'portuguese', 'russian',
        'italian', 'dutch', 'polish', 'turkish', 'vietnamese', 'thai'
    }
    
    def __init__(self):
        """Initialize the parser"""
        self.text = ""
        self.lines = []
    
    def parse(self, resume_text: str) -> Dict:
        """
        Main parsing method
        
        Args:
            resume_text: Raw resume text
            
        Returns:
            Dictionary with parsed resume data
        """
        self.text = self._clean_text(resume_text)
        self.lines = self.text.split('\n')
        
        # Extract all components
        personal_info = self._extract_personal_info()
        skills = self._extract_skills()
        experience = self._extract_experience()
        education = self._extract_education()
        summary = self._extract_summary()
        
        return {
            'personal_info': asdict(personal_info),
            'skills': asdict(skills),
            'experience': [asdict(exp) for exp in experience],
            'education': [asdict(edu) for edu in education],
            'summary': summary,
            'raw_text': self.text,
            'metadata': {
                'total_words': len(self.text.split()),
                'total_characters': len(self.text),
                'total_lines': len(self.lines)
            }
        }
    
    def _clean_text(self, text: str) -> str:
        """Clean and normalize text"""
        # Remove excessive whitespace
        text = re.sub(r'\s+', ' ', text)
        # Remove non-printable characters
        text = ''.join(char for char in text if char.isprintable() or char == '\n')
        return text.strip()
    
    def _extract_personal_info(self) -> PersonalInfo:
        """Extract personal information"""
        info = PersonalInfo()
        
        # Extract email
        email_match = re.search(self.EMAIL_PATTERN, self.text)
        if email_match:
            info.email = email_match.group(0)
        
        # Extract phone
        phone_match = re.search(self.PHONE_PATTERN, self.text)
        if phone_match:
            info.phone = phone_match.group(0)
        
        # Extract LinkedIn
        linkedin_match = re.search(self.LINKEDIN_PATTERN, self.text, re.IGNORECASE)
        if linkedin_match:
            info.linkedin = linkedin_match.group(0)
        
        # Extract GitHub
        github_match = re.search(self.GITHUB_PATTERN, self.text, re.IGNORECASE)
        if github_match:
            info.github = github_match.group(0)
        
        # Extract name (usually first line or before email)
        info.name = self._extract_name()
        
        # Extract location
        info.location = self._extract_location()
        
        return info
    
    def _extract_name(self) -> Optional[str]:
        """Extract candidate name"""
        # Name is usually in the first few lines
        for line in self.lines[:5]:
            line = line.strip()
            # Skip lines with email or phone
            if '@' in line or re.search(r'\d{3}[-.\s]\d{3}', line):
                continue
            # Check if line looks like a name (2-4 words, capitalized)
            words = line.split()
            if 2 <= len(words) <= 4 and all(w[0].isupper() for w in words if w):
                return line
        return None
    
    def _extract_location(self) -> Optional[str]:
        """Extract location/address"""
        # Look for city, state/country patterns
        location_pattern = r'\b[A-Z][a-z]+(?:\s[A-Z][a-z]+)?,\s*[A-Z]{2}\b|\b[A-Z][a-z]+,\s*[A-Z][a-z]+\b'
        match = re.search(location_pattern, self.text)
        return match.group(0) if match else None
    
    def _extract_skills(self) -> Skills:
        """Extract and categorize skills"""
        text_lower = self.text.lower()
        
        # Find technical skills
        technical = [skill for skill in self.TECHNICAL_SKILLS if skill in text_lower]
        
        # Find soft skills
        soft = [skill for skill in self.SOFT_SKILLS if skill in text_lower]
        
        # Find tools
        tools = [skill for skill in self.TOOLS if skill in text_lower]
        
        # Find languages (but exclude programming languages)
        languages = [lang for lang in self.LANGUAGES if lang in text_lower]
        
        return Skills(
            technical=sorted(list(set(technical))),
            soft=sorted(list(set(soft))),
            tools=sorted(list(set(tools))),
            languages=sorted(list(set(languages)))
        )
    
    def _extract_experience(self) -> List[Experience]:
        """Extract work experience entries"""
        experiences = []
        
        # Find experience section
        exp_section = self._find_section(['experience', 'work history', 'employment'])
        if not exp_section:
            return experiences
        
        # Common job title patterns
        job_patterns = [
            r'\b(?:senior|junior|lead|staff|principal)?\s*(?:software|data|systems|network|web|mobile|frontend|backend|full[\s-]?stack)?\s*(?:engineer|developer|architect|scientist|analyst|designer|manager|director|consultant)\b',
            r'\b(?:project|product|engineering|technical|program)\s+(?:manager|lead|director)\b',
            r'\b(?:intern|internship|trainee)\b'
        ]
        
        current_exp = None
        for line in exp_section:
            line = line.strip()
            if not line:
                continue
            
            # Check if line contains a job title
            is_job_title = any(re.search(pattern, line, re.IGNORECASE) for pattern in job_patterns)
            
            if is_job_title:
                # Save previous experience
                if current_exp:
                    experiences.append(current_exp)
                
                # Parse new experience entry
                parts = re.split(r'\s*[-–|]\s*', line)
                role = parts[0].strip() if parts else line
                company = parts[1].strip() if len(parts) > 1 else ""
                
                # Extract duration
                date_pattern = r'\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}\b|\b\d{4}\b|\bPresent\b'
                dates = re.findall(date_pattern, line, re.IGNORECASE)
                duration = ' - '.join(dates) if dates else ""
                
                current_exp = Experience(role=role, company=company, duration=duration)
            
            elif current_exp and (line.startswith('•') or line.startswith('-') or line.startswith('*')):
                # Add description bullet
                bullet = line.lstrip('•-* ').strip()
                if bullet:
                    current_exp.description.append(bullet)
        
        # Add last experience
        if current_exp:
            experiences.append(current_exp)
        
        return experiences
    
    def _extract_education(self) -> List[Education]:
        """Extract education entries"""
        educations = []
        
        # Find education section
        edu_section = self._find_section(['education', 'academic', 'qualification'])
        if not edu_section:
            return educations
        
        # Degree keywords
        degree_patterns = [
            r'\b(?:bachelor|master|phd|doctorate|associate|diploma)(?:\'s)?(?:\s+of\s+(?:science|arts|engineering|business))?\b',
            r'\b(?:b\.?s\.?|m\.?s\.?|b\.?a\.?|m\.?a\.?|mba|ph\.?d\.?|b\.?tech|m\.?tech)\b'
        ]
        
        for line in edu_section:
            line = line.strip()
            if not line:
                continue
            
            # Check if line contains a degree
            degree_match = None
            for pattern in degree_patterns:
                match = re.search(pattern, line, re.IGNORECASE)
                if match:
                    degree_match = match.group(0)
                    break
            
            if degree_match:
                # Extract institution (usually follows degree or is on same line)
                institution = ""
                remaining = line[line.lower().find(degree_match.lower()) + len(degree_match):].strip()
                if remaining:
                    # Remove leading separators
                    remaining = remaining.lstrip(',-–|').strip()
                    # Take the next few words as institution
                    words = remaining.split()
                    institution = ' '.join(words[:5])  # Reasonable institution name length
                
                # Extract year
                year_match = re.search(r'\b(20\d{2}|19\d{2})\b', line)
                year = year_match.group(0) if year_match else None
                
                # Extract GPA
                gpa_match = re.search(r'gpa:?\s*(\d\.\d+)', line, re.IGNORECASE)
                gpa = gpa_match.group(1) if gpa_match else None
                
                # Extract field
                field_keywords = [
                    'computer science', 'engineering', 'business', 'mathematics',
                    'physics', 'chemistry', 'biology', 'economics'
                ]
                field = None
                line_lower = line.lower()
                for keyword in field_keywords:
                    if keyword in line_lower:
                        field = keyword
                        break
                
                educations.append(Education(
                    degree=degree_match,
                    institution=institution,
                    year=year,
                    gpa=gpa,
                    field=field
                ))
        
        return educations
    
    def _extract_summary(self) -> str:
        """Extract professional summary/objective"""
        # Look for summary section
        summary_section = self._find_section(['summary', 'objective', 'profile', 'about'])
        
        if summary_section:
            # Join lines to form summary
            summary = ' '.join(line.strip() for line in summary_section if line.strip())
            return summary[:500]  # Limit to 500 characters
        
        return ""
    
    def _find_section(self, section_names: List[str]) -> Optional[List[str]]:
        """
        Find and extract a section from resume
        
        Args:
            section_names: List of possible section header names
            
        Returns:
            List of lines in that section
        """
        section_lines = []
        in_section = False
        section_pattern = '|'.join(section_names)
        
        for i, line in enumerate(self.lines):
            line_lower = line.lower().strip()
            
            # Check if this is a section header
            if re.match(rf'^({section_pattern})\b', line_lower):
                in_section = True
                continue
            
            # Check if we hit a new section (common headers)
            if in_section and re.match(r'^(experience|education|skills|projects|certifications|awards|summary|objective)\b', line_lower):
                # Check if it's not the section we're looking for
                if not any(name in line_lower for name in section_names):
                    break
            
            # Add line to section
            if in_section:
                section_lines.append(line)
        
        return section_lines if section_lines else None


# ============================================================================
# USAGE EXAMPLE
# ============================================================================

def demo_parser():
    """Demonstrate the parser"""
    
    sample_resume = """
    Jane Smith
    jane.smith@email.com | (555) 987-6543 | New York, NY
    linkedin.com/in/janesmith | github.com/janesmith
    
    PROFESSIONAL SUMMARY
    Results-driven Software Engineer with 4+ years of experience in building
    scalable web applications. Expertise in Python, JavaScript, and cloud technologies.
    
    SKILLS
    Technical: Python, JavaScript, React, Node.js, TypeScript, SQL, MongoDB
    Tools: Git, Docker, AWS, Jenkins, Jira
    Soft Skills: Leadership, Communication, Agile, Problem Solving
    
    EXPERIENCE
    
    Senior Software Engineer - TechCorp Inc
    Jan 2021 - Present
    • Architected microservices platform serving 1M+ users
    • Led team of 6 engineers in successful product launch
    • Improved API performance by 45% through optimization
    
    Software Engineer - StartupXYZ
    Jun 2019 - Dec 2020
    • Developed RESTful APIs using Python and Flask
    • Implemented CI/CD pipeline reducing deployment time by 60%
    
    EDUCATION
    
    Bachelor of Science in Computer Science
    Massachusetts Institute of Technology, 2019
    GPA: 3.9/4.0
    
    CERTIFICATIONS
    • AWS Certified Solutions Architect
    • Certified Scrum Master
    """
    
    # Create parser and parse resume
    parser = ResumeParser()
    result = parser.parse(sample_resume)
    
    # Display results
    print("=" * 70)
    print("RESUME PARSING RESULTS")
    print("=" * 70)
    print()
    
    print("PERSONAL INFO:")
    for key, value in result['personal_info'].items():
        if value:
            print(f"  {key.capitalize()}: {value}")
    print()
    
    print("SKILLS:")
    for category, skills in result['skills'].items():
        if skills:
            print(f"  {category.capitalize()}: {len(skills)} skills")
            print(f"    {', '.join(skills[:5])}{'...' if len(skills) > 5 else ''}")
    print()
    
    print(f"EXPERIENCE: {len(result['experience'])} positions")
    for exp in result['experience']:
        print(f"  • {exp['role']} at {exp['company']}")
        print(f"    {exp['duration']}")
    print()
    
    print(f"EDUCATION: {len(result['education'])} entries")
    for edu in result['education']:
        print(f"  • {edu['degree']} - {edu['institution']}")
    print()
    
    print("METADATA:")
    for key, value in result['metadata'].items():
        print(f"  {key}: {value}")
    
    print()
    print("=" * 70)
    
    return result


if __name__ == "__main__":
    """Run demo"""
    import json
    
    print("\n🚀 RESUME PARSER DEMO\n")
    result = demo_parser()
    
    # Save to JSON
    with open('parsed_resume.json', 'w') as f:
        json.dump(result, f, indent=2)
    
    print("\n✅ Results saved to 'parsed_resume.json'\n")

